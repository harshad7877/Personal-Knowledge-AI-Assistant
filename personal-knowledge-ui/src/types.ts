
export type Screen =
  | 'dashboard'
  | 'chat'
  | 'documents'
  | 'search'
  | 'study'
  | 'history'
  | 'settings'
  | 'help'

export interface DocumentItem {
  id: string
  hash: string
  filename: string
  contentType?: string
  size?: number
  status?: string
  uploadedAt?: string
}

export interface SourceItem {
  filename: string
  content?: string
  text?: string
  page?: number
  score?: number
  documentHash?: string
}

export interface RagAnswer {
  answer: string
  conversationId?: string
  sources?: SourceItem[]
}

export interface SearchResult {
  content?: string
  text?: string
  filename?: string
  page?: number
  score?: number
  documentHash?: string
}

export interface Conversation {
  id: string
  title: string
  updatedAt: string
  messages: { role: 'user' | 'assistant'; content: string }[]
}
