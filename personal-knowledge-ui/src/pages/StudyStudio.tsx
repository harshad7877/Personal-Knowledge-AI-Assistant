
import { useState } from 'react'
import {
  BookOpen, Brain, CheckCircle2, Copy, FileText, GraduationCap,
  ListChecks, RefreshCw, Sparkles, WandSparkles,
} from 'lucide-react'
import { askRag } from '../services/api'

type Mode = 'summary' | 'notes' | 'flashcards' | 'quiz'

const modes: { id: Mode; label: string; description: string; icon: typeof BookOpen }[] = [
  { id: 'summary', label: 'Smart summary', description: 'Get the key ideas and conclusions.', icon: BookOpen },
  { id: 'notes', label: 'Revision notes', description: 'Create structured notes for revision.', icon: ListChecks },
  { id: 'flashcards', label: 'Flashcards', description: 'Generate question-and-answer cards.', icon: Brain },
  { id: 'quiz', label: 'Practice quiz', description: 'Test your understanding of the material.', icon: GraduationCap },
]

const prompts: Record<Mode, string> = {
  summary: 'Create a concise, well-structured summary of the most important information in my uploaded documents. Include key concepts, explanations, and a short takeaway. Use only information supported by the retrieved context and clearly state if information is missing.',
  notes: 'Create exam-ready revision notes from my uploaded documents. Use clear headings, concise bullet points, definitions, important steps, examples where supported, and a final quick-revision section. Do not invent facts beyond the retrieved context.',
  flashcards: 'Create 10 useful flashcards from my uploaded documents. Format each as Question: and Answer:. Focus on important definitions, concepts, processes, and distinctions. Use only information supported by the retrieved context.',
  quiz: 'Create 10 practice quiz questions from my uploaded documents. Include a mix of conceptual and application questions. Provide four options for each multiple-choice question, then give the correct answer and a brief explanation. Use only information supported by the retrieved context.',
}

export default function StudyStudio() {
  const [mode, setMode] = useState<Mode>('summary')
  const [topic, setTopic] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [conversationId, setConversationId] = useState<string>()
  const [copied, setCopied] = useState(false)

  async function generate() {
    setLoading(true)
    setError('')
    setResult('')
    setCopied(false)

    const prompt = `${prompts[mode]}${topic.trim() ? ` Focus specifically on this topic: ${topic.trim()}.` : ''}`

    try {
      const response = await askRag(prompt, conversationId)
      if (response.conversationId) setConversationId(response.conversationId)
      setResult(response.answer || 'The backend did not return an answer.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not generate study material.')
    } finally {
      setLoading(false)
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setError('Could not copy the result. Select the text and copy it manually.')
    }
  }

  return (
    <div className="study-layout page-stack">
      <section className="study-hero">
        <div className="study-hero-copy">
          <div className="eyebrow"><span /> LEARN FROM YOUR OWN KNOWLEDGE</div>
          <h2>Turn information<br />into <span>understanding.</span></h2>
          <p>Transform your indexed documents into useful revision material with your RAG assistant.</p>
        </div>
        <div className="study-hero-art"><BookOpen size={76} strokeWidth={1.2} /><Sparkles size={23} /></div>
      </section>

      <section className="surface-panel study-builder">
        <div className="panel-heading">
          <div><h3>Build your study material</h3><p>Choose a format and optionally focus on a specific topic.</p></div>
          <WandSparkles size={20} className="panel-heading-icon" />
        </div>

        <div className="study-mode-grid">
          {modes.map(({ id, label, description, icon: Icon }) => (
            <button className={`study-mode-card ${mode === id ? 'selected' : ''}`} key={id} onClick={() => setMode(id)}>
              <span className="study-mode-icon"><Icon size={20} /></span>
              <strong>{label}</strong>
              <small>{description}</small>
              {mode === id && <CheckCircle2 className="study-mode-check" size={17} />}
            </button>
          ))}
        </div>

        <label className="field-label" htmlFor="study-topic">Topic or chapter <span>OPTIONAL</span></label>
        <input
          className="text-input"
          id="study-topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="e.g. Java multithreading, RAG architecture, database normalization"
          maxLength={300}
        />

        <div className="study-builder-footer">
          <p><FileText size={14} /> Uses the indexed context available to your RAG backend.</p>
          <button className="primary" onClick={() => void generate()} disabled={loading}>
            {loading ? <span className="button-spinner" /> : <Sparkles size={16} />}
            {loading ? 'Generating…' : 'Generate material'}
          </button>
        </div>
      </section>

      {(error || result || loading) && (
        <section className="surface-panel study-output">
          <div className="panel-heading">
            <div><h3>Your study material</h3><p>{modes.find((item) => item.id === mode)?.label}</p></div>
            {result && <button className="secondary-button" onClick={() => void copyResult()}><Copy size={14} /> {copied ? 'Copied' : 'Copy text'}</button>}
          </div>
          {error && <div className="inline-notice error">{error}</div>}
          {loading ? (
            <div className="empty-state"><div className="loading-spinner" /><strong>Preparing your study material</strong><p>Retrieving relevant information and generating a response…</p></div>
          ) : result ? (
            <pre className="study-result-text">{result}</pre>
          ) : null}
        </section>
      )}

      <div className="study-disclaimer"><RefreshCw size={14} /> Study material is generated on demand. Review it against the original source documents.</div>
    </div>
  )
}
