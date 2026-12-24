
import type {
  DocumentItem,
  RagAnswer,
  SearchResult,
} from '../types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080')
  .replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE}${path}`, init)
  } catch {
    throw new Error(
      `Cannot connect to Knowledge AI backend at ${API_BASE}. Check that Spring Boot is running.`,
    )
  }

  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(message || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value
  }
  return ''
}

function firstNumber(...values: unknown[]): number | undefined {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return undefined
}

function normalizeDocument(value: unknown, index: number): DocumentItem {
  const item = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const hash = firstString(item.hash, item.documentHash, item.sha256, item.id)
  const filename = firstString(item.filename, item.fileName, item.name, item.originalFilename)
    || `Document ${index + 1}`

  return {
    id: firstString(item.id, hash) || `${filename}-${index}`,
    hash: hash || firstString(item.id),
    filename,
    contentType: firstString(item.contentType, item.mimeType),
    size: firstNumber(item.size, item.fileSize),
    status: firstString(item.status, item.state) || 'Indexed',
    uploadedAt: firstString(item.uploadedAt, item.createdAt, item.uploadTime),
  }
}

function unwrapArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value

  if (value && typeof value === 'object') {
    const item = value as Record<string, unknown>
    for (const key of ['documents', 'content', 'results', 'items', 'data']) {
      if (Array.isArray(item[key])) return item[key] as unknown[]
    }
  }

  return []
}

export async function getHealth(): Promise<unknown> {
  return request('/api/health')
}

export async function getDocuments(): Promise<DocumentItem[]> {
  const data = await request<unknown>('/api/documents')
  return unwrapArray(data).map(normalizeDocument)
}

export async function uploadDocument(file: File): Promise<unknown> {
  const form = new FormData()
  form.append('file', file)

  return request('/api/documents/upload', {
    method: 'POST',
    body: form,
  })
}

export async function deleteDocument(hash: string): Promise<void> {
  if (!hash) {
    throw new Error('This document has no deletion identifier.')
  }

  await request(`/api/documents/${encodeURIComponent(hash)}`, {
    method: 'DELETE',
  })
}

export async function semanticSearch(query: string): Promise<SearchResult[]> {
  const params = new URLSearchParams({ query })
  const data = await request<unknown>(`/api/search?${params.toString()}`)

  return unwrapArray(data).map((value) => {
    const item = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>

    return {
      content: firstString(item.content, item.text, item.chunk, item.passage),
      text: firstString(item.text, item.content, item.chunk, item.passage),
      filename: firstString(item.filename, item.fileName, item.documentName, item.source),
      page: firstNumber(item.page, item.pageNumber),
      score: firstNumber(item.score, item.similarity, item.relevanceScore),
      documentHash: firstString(item.documentHash, item.hash),
    }
  })
}

export async function askRag(
  question: string,
  conversationId?: string,
): Promise<RagAnswer> {
  const payload: Record<string, string> = { question }

  if (conversationId) payload.conversationId = conversationId

  const data = await request<unknown>('/api/rag/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const item = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>

  const rawSources = Array.isArray(item.sources)
    ? item.sources
    : Array.isArray(item.references)
      ? item.references
      : Array.isArray(item.documents)
        ? item.documents
        : []

  const sources = rawSources.map((value) => {
    const source = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
    return {
      filename: firstString(source.filename, source.fileName, source.documentName, source.source) || 'Source document',
      content: firstString(source.content, source.text, source.passage, source.chunk),
      text: firstString(source.text, source.content, source.passage, source.chunk),
      page: firstNumber(source.page, source.pageNumber),
      score: firstNumber(source.score, source.similarity),
      documentHash: firstString(source.documentHash, source.hash),
    }
  })

  return {
    answer: firstString(item.answer, item.response, item.content, item.message, data),
    conversationId: firstString(item.conversationId, item.chatId) || conversationId,
    sources,
  }
}

export function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes < 0) return 'Size unavailable'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
