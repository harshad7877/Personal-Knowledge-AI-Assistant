
import { useState } from 'react'
import { Bell, Database, Monitor, Moon, ShieldCheck, SlidersHorizontal, Sun } from 'lucide-react'

export default function SettingsPage() {
  const [compact, setCompact] = useState(false)
  const [animations, setAnimations] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(true)
  const [notice, setNotice] = useState('')

  function toggle(label: string, setter: (value: boolean) => void, value: boolean) {
    setter(!value)
    setNotice(`${label} updated for this page session.`)
  }

  return (
    <div className="page-stack settings-page">
      <section className="settings-hero">
        <div className="settings-hero-icon"><SlidersHorizontal size={23} /></div>
        <h2>Make it yours.</h2>
        <p>Adjust how you work with your personal knowledge space.</p>
      </section>

      {notice && <div className="inline-notice success">{notice}</div>}

      <section className="surface-panel settings-section">
        <div className="panel-heading"><div><h3>Appearance</h3><p>Visual preferences for the workspace.</p></div><Monitor size={19} className="panel-heading-icon" /></div>

        <div className="setting-row">
          <div className="setting-icon"><Moon size={18} /></div>
          <div className="setting-copy"><strong>Dark appearance</strong><small>The workspace currently uses its dark visual theme.</small></div>
          <span className="setting-badge"><Sun size={13} /> Dark theme</span>
        </div>

        <div className="setting-row">
          <div className="setting-icon"><Monitor size={18} /></div>
          <div className="setting-copy"><strong>Compact layout</strong><small>Reduce some spacing in workspace panels.</small></div>
          <button className={`toggle ${compact ? 'toggle-on' : ''}`} role="switch" aria-checked={compact} onClick={() => toggle('Compact layout', setCompact, compact)}><span /></button>
        </div>

        <div className="setting-row">
          <div className="setting-icon"><SlidersHorizontal size={18} /></div>
          <div className="setting-copy"><strong>Motion effects</strong><small>Enable floating illustrations and interface transitions.</small></div>
          <button className={`toggle ${animations ? 'toggle-on' : ''}`} role="switch" aria-checked={animations} onClick={() => toggle('Motion effects', setAnimations, animations)}><span /></button>
        </div>
      </section>

      <section className="surface-panel settings-section">
        <div className="panel-heading"><div><h3>Privacy and safety</h3><p>Controls for potentially destructive actions.</p></div><ShieldCheck size={19} className="panel-heading-icon" /></div>

        <div className="setting-row">
          <div className="setting-icon"><ShieldCheck size={18} /></div>
          <div className="setting-copy"><strong>Confirm document deletion</strong><small>Ask before permanently deleting a document from the library.</small></div>
          <button className={`toggle ${confirmDelete ? 'toggle-on' : ''}`} role="switch" aria-checked={confirmDelete} onClick={() => toggle('Delete confirmation', setConfirmDelete, confirmDelete)}><span /></button>
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Database size={18} /></div>
          <div className="setting-copy"><strong>Knowledge storage</strong><small>Document storage and retrieval are managed by the connected backend.</small></div>
          <span className="setting-badge">Backend managed</span>
        </div>
        <div className="setting-row">
          <div className="setting-icon"><Bell size={18} /></div>
          <div className="setting-copy"><strong>Notifications</strong><small>Account notifications require a notification service to be configured.</small></div>
          <span className="setting-badge">Not connected</span>
        </div>
      </section>

      <div className="settings-footnote">Workspace preferences on this screen are temporary. Persistence and account-level settings can be added with a dedicated backend API.</div>
    </div>
  )
}
