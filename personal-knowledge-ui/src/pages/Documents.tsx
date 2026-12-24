
import { useEffect, useRef, useState, type DragEvent } from 'react'
import {
  UploadCloud,
  FileText,
  Search,
  Trash2,
  RefreshCw,
  Files,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  ArrowUpRight,
} from 'lucide-react'
import { deleteDocument, formatBytes, getDocuments, uploadDocument } from '../services/api'
import type { DocumentItem } from '../types'

export default function Documents() {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')
  const [deleting, setDeleting] = useState<string>()
  const fileInput = useRef<HTMLInputElement>(null)

  async function refresh() {
    setLoading(true)
    setError('')
    try {
      setDocuments(await getDocuments())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load documents.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void refresh() }, [])

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files)
    if (!list.length) return

    setMessage('')
    setError('')

    const invalid = list.find((file) =>
      file.type !== 'application/pdf' &&
      !file.name.toLowerCase().endsWith('.pdf'),
    )

    if (invalid) {
      setError(`${invalid.name} is not a PDF. Please select PDF files only.`)
      return
    }

    const oversized = list.find((file) => file.size > 10 * 1024 * 1024)
    if (oversized) {
      setError(`${oversized.name} exceeds the 10 MB per-file limit.`)
      return
    }

    setUploading(true)
    let succeeded = 0
    const failures: string[] = []

    try {
      for (let i = 0; i < list.length; i++) {
        setProgress(`Uploading ${i + 1} of ${list.length}: ${list[i].name}`)
        try {
          await uploadDocument(list[i])
          succeeded++
        } catch (cause) {
          failures.push(
            `${list[i].name}: ${cause instanceof Error ? cause.message : 'Upload failed'}`,
          )
        }
      }

      if (succeeded) setMessage(`${succeeded} PDF file${succeeded === 1 ? '' : 's'} uploaded successfully.`)
      if (failures.length) setError(failures.join(' · '))

      await refresh()
    } finally {
      setUploading(false)
      setProgress('')
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function removeDocument(document: DocumentItem) {
    if (!window.confirm(`Delete "${document.filename}" from your knowledge base?`)) return

    setDeleting(document.id)
    setError('')
    setMessage('')

    try {
      await deleteDocument(document.hash)
      setDocuments((previous) => previous.filter((item) => item.id !== document.id))
      setMessage(`Deleted ${document.filename}.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Document deletion failed.')
    } finally {
      setDeleting(undefined)
    }
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length) void handleFiles(event.dataTransfer.files)
  }

  const filtered = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(filter.toLowerCase()),
  )
  const totalSize = documents.reduce((total, doc) => total + (doc.size || 0), 0)

  return (
    <div className="page-stack">
      <section className={`upload-zone ${dragging ? 'upload-zone-dragging' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
      >
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={(event) => event.target.files && void handleFiles(event.target.files)}
        />
        <div className="upload-symbol"><UploadCloud size={27} /></div>
        <h2>Bring your knowledge together.</h2>
        <p>Drop your PDFs here, or select files from your computer.</p>
        <button className="primary" onClick={() => fileInput.current?.click()} disabled={uploading}>
          <Plus size={16} /> {uploading ? 'Uploading…' : 'Choose PDF files'}
        </button>
        <div className="upload-hints">
          <span><CheckCircle2 size={13} /> PDF documents</span>
          <span>Maximum 10 MB per file</span>
          <span>Multiple files supported</span>
        </div>
        {uploading && <div className="upload-progress"><span /><p>{progress}</p></div>}
      </section>

      {message && <div className="inline-notice success"><CheckCircle2 size={16} /> {message}<button onClick={() => setMessage('')}><X size={14} /></button></div>}
      {error && <div className="inline-notice error"><AlertCircle size={16} /><span>{error}</span><button onClick={() => setError('')}><X size={14} /></button></div>}

      <section className="stat-grid document-stats">
        <article className="stat-card">
          <div className="stat-icon purple"><Files size={18} /></div>
          <span className="stat-label">Total documents</span>
          <strong>{loading ? '—' : documents.length}</strong>
          <small>Listed by the backend</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon blue"><UploadCloud size={18} /></div>
          <span className="stat-label">Total file size</span>
          <strong>{formatBytes(totalSize)}</strong>
          <small>Based on API file metadata</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon green"><CheckCircle2 size={18} /></div>
          <span className="stat-label">Library status</span>
          <strong>{loading ? 'Loading' : error ? 'Check needed' : 'Loaded'}</strong>
          <small>Current library request state</small>
        </article>
      </section>

      <section className="surface-panel document-library">
        <div className="panel-heading document-heading">
          <div><h3>Your document library</h3><p>Manage the files available to your RAG assistant.</p></div>
          <button className="secondary-button" onClick={() => void refresh()} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin-icon' : ''} /> Refresh
          </button>
        </div>

        <div className="library-toolbar">
          <div className="search-field">
            <Search size={16} />
            <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter documents by name…" />
          </div>
          <span className="result-count">{filtered.length} file{filtered.length === 1 ? '' : 's'}</span>
        </div>

        {loading ? (
          <div className="empty-state"><div className="loading-spinner" /> Loading your library…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Files size={24} /></div>
            <strong>{filter ? 'No matching documents' : 'Your library is empty'}</strong>
            <p>{filter ? 'Try another search term.' : 'Upload a PDF to start building your searchable knowledge base.'}</p>
            {!filter && <button className="secondary-button" onClick={() => fileInput.current?.click()}><UploadCloud size={15} /> Upload a PDF</button>}
          </div>
        ) : (
          <div className="document-table-wrap">
            <table className="document-table">
              <thead><tr><th>Document</th><th>Size</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <div className="table-file">
                        <span><FileText size={19} /></span>
                        <div><strong title={doc.filename}>{doc.filename}</strong><small>{doc.uploadedAt || 'In your library'}</small></div>
                      </div>
                    </td>
                    <td>{formatBytes(doc.size)}</td>
                    <td><span className="status-pill"><i /> {doc.status || 'Indexed'}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="icon-button danger-hover" title="Delete document" disabled={deleting === doc.id} onClick={() => void removeDocument(doc)}>
                          {deleting === doc.id ? <span className="button-spinner" /> : <Trash2 size={16} />}
                        </button>
                        <button className="icon-button" title="Ask about this document" onClick={() => window.dispatchEvent(new CustomEvent('knowledge-navigate', { detail: 'chat' }))}>
                          <ArrowUpRight size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
