
import { useState } from 'react'
import { Bookmark, Clock3, FileText, MessageSquare, Search, Trash2 } from 'lucide-react'

type Props = { onOpenChat: () => void }

export default function HistoryPage({ onOpenChat }: Props) {
  const [saved, setSaved] = useState<string[]>([])
  const [note, setNote] = useState('')

  function saveCurrentNote() {
    const value = note.trim()
    if (!value) return
    setSaved((previous) => [value, ...previous])
    setNote('')
  }

  return (
    <div className="page-stack">
      <section className="history-hero">
        <div className="history-hero-icon"><Clock3 size={24} /></div>
        <h2>Your knowledge journey.</h2>
        <p>Keep useful ideas close and return to the work that matters.</p>
      </section>

      <div className="history-columns">
        <section className="surface-panel">
          <div className="panel-heading">
            <div><h3>Conversation history</h3><p>Persistent history requires a backend endpoint.</p></div>
            <MessageSquare size={18} className="panel-heading-icon" />
          </div>
          <div className="empty-state">
            <div className="empty-icon"><MessageSquare size={23} /></div>
            <strong>No saved conversations yet</strong>
            <p>This workspace doesn't currently fetch persisted conversations. Start a new chat to ask your documents a question.</p>
            <button className="primary" onClick={onOpenChat}>Open AI assistant</button>
          </div>
        </section>

        <section className="surface-panel">
          <div className="panel-heading">
            <div><h3>Saved ideas</h3><p>Notes saved in this browser session</p></div>
            <Bookmark size={18} className="panel-heading-icon" />
          </div>

          <label className="field-label" htmlFor="saved-note">Save a useful takeaway</label>
          <textarea
            className="text-input saved-note-input"
            id="saved-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Write a key insight, definition, or reminder…"
            rows={4}
            maxLength={2000}
          />
          <button className="primary save-note-button" onClick={saveCurrentNote} disabled={!note.trim()}>Save note <Bookmark size={15} /></button>

          <div className="saved-note-list">
            {saved.map((item, index) => (
              <article className="saved-note" key={`${index}-${item.slice(0, 20)}`}>
                <FileText size={17} />
                <p>{item}</p>
                <button className="icon-button danger-hover" title="Delete saved note" onClick={() => setSaved((previous) => previous.filter((_, i) => i !== index))}><Trash2 size={15} /></button>
              </article>
            ))}
          </div>
          {!saved.length && <p className="side-empty">Notes you save here stay in this page's current session only.</p>}
        </section>
      </div>
    </div>
  )
}
