
import { useRef, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  Copy,
  FileText,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react'
import { askRag } from '../services/api'
import type { SourceItem } from '../types'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: SourceItem[]
}

const suggestions = [
  { title: 'Summarize my notes', detail: 'Find the main ideas across my documents' },
  { title: 'Explain a difficult topic', detail: 'Break down a concept step by step' },
  { title: 'Prepare for an interview', detail: 'Find interview-relevant information' },
  { title: 'Compare two concepts', detail: 'Identify similarities and differences' },
]

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [conversationId, setConversationId] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<string>()
  const [showSources, setShowSources] = useState(true)
  const textarea = useRef<HTMLTextAreaElement>(null)

  async function sendQuestion(value: string) {
    const clean = value.trim()
    if (!clean || busy) return

    setQuestion('')
    setError('')

    const userMessage: Message = { id: newId(), role: 'user', content: clean }
    const assistantId = newId()

    setMessages((previous) => [
      ...previous,
      userMessage,
      { id: assistantId, role: 'assistant', content: '' },
    ])
    setBusy(true)

    try {
      const result = await askRag(clean, conversationId)
      if (result.conversationId) setConversationId(result.conversationId)

      setMessages((previous) => previous.map((message) =>
        message.id === assistantId
          ? {
              ...message,
              content: result.answer || 'The API returned no answer text. Check the response format from /api/rag/ask.',
              sources: result.sources || [],
            }
          : message,
      ))
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Something went wrong.'
      setMessages((previous) => previous.filter((item) => item.id !== assistantId))
      setError(message)
    } finally {
      setBusy(false)
      textarea.current?.focus()
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendQuestion(question)
  }

  async function copyAnswer(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(id)
      window.setTimeout(() => setCopied(undefined), 1600)
    } catch {
      setError('Copy failed. Select the answer text and copy it manually.')
    }
  }

  function startNewChat() {
    setMessages([])
    setConversationId(undefined)
    setQuestion('')
    setError('')
  }

  return (
    <div className="chat-page">
      <section className="chat-main">
        <div className="chat-toolbar">
          <div className="chat-title">
            <div className="chat-title-icon"><Bot size={20} /></div>
            <div><h2>Knowledge assistant</h2><p><span className="online-dot" /> Answers grounded in your knowledge base</p></div>
          </div>
          <button className="secondary-button" onClick={startNewChat}><Plus size={15} /> New chat</button>
        </div>

        <div className="chat-scroll">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="chat-welcome-orb"><Sparkles size={30} /></div>
              <div className="eyebrow"><span /> YOUR DOCUMENTS, WITH CONTEXT</div>
              <h2>What would you like<br /><span>to understand today?</span></h2>
              <p>Ask a question about your PDFs. I'll look for relevant information in your indexed documents.</p>

              <div className="suggestion-grid">
                {suggestions.map((suggestion) => (
                  <button
                    className="suggestion-card"
                    key={suggestion.title}
                    onClick={() => {
                      setQuestion(suggestion.title)
                      textarea.current?.focus()
                    }}
                  >
                    <strong>{suggestion.title}</strong>
                    <small>{suggestion.detail}</small>
                    <ArrowRight size={15} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article className={`message message-${message.role}`} key={message.id}>
                  <div className={`message-avatar ${message.role}`}>
                    {message.role === 'user' ? <UserRound size={17} /> : <Bot size={18} />}
                  </div>
                  <div className="message-body">
                    <div className="message-author">{message.role === 'user' ? 'You' : 'Knowledge AI'}</div>
                    {message.content ? (
                      <div className="message-content">{message.content}</div>
                    ) : (
                      <div className="typing-indicator"><span /><span /><span /> <small>Searching your knowledge…</small></div>
                    )}

                    {message.role === 'assistant' && message.content && (
                      <div className="answer-actions">
                        <button onClick={() => void copyAnswer(message.id, message.content)}>
                          {copied === message.id ? <Check size={14} /> : <Copy size={14} />}
                          {copied === message.id ? 'Copied' : 'Copy answer'}
                        </button>
                        {!!message.sources?.length && (
                          <button onClick={() => setShowSources(!showSources)}>
                            <FileText size={14} /> {showSources ? 'Hide sources' : `View sources (${message.sources.length})`}
                          </button>
                        )}
                      </div>
                    )}

                    {message.role === 'assistant' && showSources && !!message.sources?.length && (
                      <div className="message-sources">
                        <div className="source-heading"><FileText size={15} /> Sources used for this answer</div>
                        {message.sources.map((source, index) => (
                          <div className="message-source" key={`${source.filename}-${index}`}>
                            <FileText size={17} />
                            <div>
                              <strong>{source.filename}</strong>
                              {source.page !== undefined && <small>Page {source.page}</small>}
                              {source.content && <p>{source.content}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
              <div ref={(node) => node?.scrollIntoView({ behavior: 'smooth', block: 'end' })} />
            </div>
          )}
        </div>

        {error && (
          <div className="chat-error">
            <X size={16} /><span>{error}</span>
            <button onClick={() => setError('')}>Dismiss</button>
          </div>
        )}

        <div className="chat-composer-wrap">
          <form className="chat-composer" onSubmit={submit}>
            <textarea
              ref={textarea}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask anything about your documents…"
              rows={2}
              maxLength={4000}
              disabled={busy}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  void sendQuestion(question)
                }
              }}
            />
            <div className="composer-bottom">
              <span><Sparkles size={13} /> Responses use your indexed knowledge</span>
              <div>
                <small>{question.length}/4000</small>
                <button className="send-button" type="submit" disabled={!question.trim() || busy}>
                  {busy ? <span className="button-spinner" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          </form>
          <p className="composer-disclaimer">AI can make mistakes. Verify important details against your source documents.</p>
        </div>
      </section>

      <aside className="chat-side-panel">
        <div className="side-panel-heading"><h3>How it works</h3><Sparkles size={17} /></div>
        <p className="side-panel-description">Your question is matched with relevant passages before the AI generates an answer.</p>

        {[
          ['01', 'Ask a question', 'Write naturally. No special syntax needed.'],
          ['02', 'Retrieve context', 'Relevant passages are searched in your knowledge base.'],
          ['03', 'Generate an answer', 'The model uses retrieved context to respond.'],
          ['04', 'Check the sources', 'Inspect returned source references when available.'],
        ].map(([number, title, description]) => (
          <div className="rag-step" key={number}>
            <span>{number}</span><div><strong>{title}</strong><p>{description}</p></div>
          </div>
        ))}

        <div className="privacy-note"><FileText size={17} /><div><strong>Source-first answers</strong><p>Use the source references returned by your backend to check important claims.</p></div></div>
        <button className="side-panel-link" onClick={() => setQuestion('Summarize the key points from my documents')}>
          Try a summary question <ArrowDown size={15} />
        </button>
      </aside>
    </div>
  )
}
