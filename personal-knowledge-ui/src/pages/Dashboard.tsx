
import {
  ArrowRight,
  BrainCircuit,
  Files,
  MessageSquareText,
  Search,
  Sparkles,
  UploadCloud,
  FileText,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { getDocuments, getHealth, formatBytes } from '../services/api'
import type { DocumentItem, Screen } from '../types'

type Props = { onNavigate: (screen: Screen) => void }

export default function Dashboard({ onNavigate }: Props) {
  const [documents, setDocuments] = useState<DocumentItem[]>([])
  const [health, setHealth] = useState<'checking' | 'online' | 'offline'>('checking')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const result = await getDocuments()
      setDocuments(result)
    } catch {
      setDocuments([])
    } finally {
      setLoading(false)
    }

    try {
      await getHealth()
      setHealth('online')
    } catch {
      setHealth('offline')
    }
  }

  useEffect(() => { void load() }, [])

  return (
    <div className="page-stack">
      <section className="welcome-banner">
        <div className="welcome-glow" />
        <div className="welcome-content">
          <div className="welcome-eyebrow"><Sparkles size={14} /> YOUR PERSONAL KNOWLEDGE SPACE</div>
          <h2>Your knowledge.<br /><span>Working for you.</span></h2>
          <p>Ask questions, connect ideas, and discover answers hidden in your documents.</p>
          <div className="welcome-actions">
            <button className="primary" onClick={() => onNavigate('chat')}>
              Ask your knowledge <ArrowRight size={16} />
            </button>
            <button className="banner-secondary" onClick={() => onNavigate('documents')}>
              <UploadCloud size={16} /> Add documents
            </button>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="welcome-art-ring ring-one" />
          <div className="welcome-art-ring ring-two" />
          <div className="welcome-brain"><BrainCircuit size={105} strokeWidth={1.2} /></div>
          <div className="welcome-art-tag tag-one"><Files size={15} /> Your documents</div>
          <div className="welcome-art-tag tag-two"><Search size={15} /> Semantic search</div>
          <div className="welcome-art-tag tag-three"><ShieldCheck size={15} /> Context-aware answers</div>
        </div>
      </section>

      <div className="section-heading">
        <div><h2>Your workspace</h2><p>A live overview of your knowledge base.</p></div>
        <button className="text-action" onClick={() => void load()}>Refresh data <ArrowRight size={14} /></button>
      </div>

      <section className="stat-grid">
        <article className="stat-card">
          <div className="stat-icon purple"><Files size={19} /></div>
          <span className="stat-label">Documents</span>
          <strong>{loading ? '—' : documents.length}</strong>
          <small>Files in your knowledge base</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon blue"><Search size={19} /></div>
          <span className="stat-label">Knowledge retrieval</span>
          <strong>{health === 'online' ? 'Ready' : health === 'offline' ? 'Offline' : 'Checking'}</strong>
          <small>Spring Boot API status</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon green"><Zap size={19} /></div>
          <span className="stat-label">RAG assistant</span>
          <strong>{health === 'online' ? 'Available' : 'Unverified'}</strong>
          <small>Ask questions from your files</small>
        </article>
        <article className="stat-card">
          <div className="stat-icon pink"><MessageSquareText size={19} /></div>
          <span className="stat-label">Workspace</span>
          <strong>Personal</strong>
          <small>Your private knowledge space</small>
        </article>
      </section>

      <div className="dashboard-columns">
        <section className="surface-panel recent-panel">
          <div className="panel-heading">
            <div><h3>Recent documents</h3><p>Your latest knowledge sources</p></div>
            <button className="icon-button" onClick={() => onNavigate('documents')} title="Open documents"><ArrowRight size={17} /></button>
          </div>

          {loading ? (
            <div className="empty-state"><div className="loading-spinner" /> Loading your documents…</div>
          ) : documents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><FileText size={24} /></div>
              <strong>Your knowledge base starts here</strong>
              <p>Upload a PDF to make its contents searchable and ask questions about it.</p>
              <button className="primary" onClick={() => onNavigate('documents')}>Upload your first PDF <ArrowRight size={15} /></button>
            </div>
          ) : (
            <div className="recent-list">
              {documents.slice(0, 5).map((doc) => (
                <div className="recent-row" key={doc.id}>
                  <div className="file-icon"><FileText size={19} /></div>
                  <div className="recent-file-copy">
                    <strong title={doc.filename}>{doc.filename}</strong>
                    <small>{formatBytes(doc.size)} · {doc.status || 'Available'}</small>
                  </div>
                  <span className="status-pill"><i /> {doc.status || 'Indexed'}</span>
                </div>
              ))}
            </div>
          )}

          {documents.length > 0 && (
            <button className="panel-bottom-action" onClick={() => onNavigate('documents')}>
              View all documents <ArrowRight size={15} />
            </button>
          )}
        </section>

        <section className="surface-panel quick-panel">
          <div className="panel-heading">
            <div><h3>Jump right in</h3><p>Choose what you want to do</p></div>
          </div>

          <button className="quick-action" onClick={() => onNavigate('chat')}>
            <div className="quick-icon purple"><MessageSquareText size={19} /></div>
            <div><strong>Ask a question</strong><small>Get answers from your documents</small></div>
            <ArrowRight size={16} />
          </button>
          <button className="quick-action" onClick={() => onNavigate('search')}>
            <div className="quick-icon blue"><Search size={19} /></div>
            <div><strong>Search by meaning</strong><small>Find relevant passages</small></div>
            <ArrowRight size={16} />
          </button>
          <button className="quick-action" onClick={() => onNavigate('study')}>
            <div className="quick-icon green"><Sparkles size={19} /></div>
            <div><strong>Study your notes</strong><small>Build revision material</small></div>
            <ArrowRight size={16} />
          </button>

          <div className={`connection-card ${health}`}>
            <span className="connection-indicator" />
            <div>
              <strong>{health === 'online' ? 'Backend connected' : health === 'offline' ? 'Backend unavailable' : 'Checking connection'}</strong>
              <small>{health === 'online' ? 'API health check succeeded' : 'Check that Spring Boot is running on port 8080'}</small>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
