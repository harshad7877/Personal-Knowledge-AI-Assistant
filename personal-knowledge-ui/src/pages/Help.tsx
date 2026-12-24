
import { useState } from 'react'
import { BookOpen, ChevronDown, CircleHelp, Mail, MessageSquare, Send } from 'lucide-react'

const faqs = [
  {
    q: 'What is a personal knowledge assistant?',
    a: 'It lets you ask questions about information stored in your own documents. This project uses retrieval-augmented generation (RAG): relevant passages are retrieved and supplied as context to the language model.',
  },
  {
    q: 'Why do I need to upload a PDF first?',
    a: 'The assistant searches the documents indexed by your backend. Upload a supported PDF first, then ask a question that relates to its contents.',
  },
  {
    q: 'Why might an answer be incomplete?',
    a: 'The relevant passage may not have been retrieved, the document may not have been indexed correctly, or the question may be ambiguous. Try a more specific question and check the returned sources.',
  },
  {
    q: 'Are login and Google sign-in working?',
    a: 'The current login and social sign-in screens are frontend prototypes. Real account authentication has not been connected yet.',
  },
]

export default function HelpPage() {
  const [open, setOpen] = useState<number | null>(0)
  const [feedback, setFeedback] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <div className="page-stack">
      <section className="help-hero">
        <div className="help-hero-icon"><CircleHelp size={25} /></div>
        <h2>How can we help?</h2>
        <p>Learn how to get more useful answers from your documents.</p>
      </section>

      <div className="help-columns">
        <section className="surface-panel">
          <div className="panel-heading"><div><h3>Frequently asked questions</h3><p>Practical answers for your workspace.</p></div><BookOpen size={18} className="panel-heading-icon" /></div>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div className="faq-item" key={faq.q}>
                <button className="faq-question" aria-expanded={open === index} onClick={() => setOpen(open === index ? null : index)}>
                  <span>{faq.q}</span><ChevronDown size={17} className={open === index ? 'faq-chevron open' : 'faq-chevron'} />
                </button>
                {open === index && <p className="faq-answer">{faq.a}</p>}
              </div>
            ))}
          </div>
        </section>

        <section className="surface-panel feedback-panel">
          <div className="panel-heading"><div><h3>Share feedback</h3><p>Help improve the experience.</p></div><MessageSquare size={18} className="panel-heading-icon" /></div>
          {sent ? (
            <div className="empty-state"><div className="empty-icon"><MessageSquare size={23} /></div><strong>Feedback prepared</strong><p>This demo has no feedback API connected, so your message has not been sent to a server.</p><button className="secondary-button" onClick={() => setSent(false)}>Write another</button></div>
          ) : (
            <>
              <label className="field-label" htmlFor="feedback">What could be better?</label>
              <textarea className="text-input saved-note-input" id="feedback" rows={6} maxLength={2000} value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Tell us what worked, what didn't, or what you'd like to see…" />
              <button className="primary feedback-submit" disabled={!feedback.trim()} onClick={() => setSent(true)}>Prepare feedback <Send size={15} /></button>
              <p className="feedback-note"><Mail size={14} /> Feedback is not transmitted until an API or email integration is added.</p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
