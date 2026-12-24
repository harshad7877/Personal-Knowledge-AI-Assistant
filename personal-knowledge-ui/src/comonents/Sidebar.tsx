
import {
  BrainCircuit,
  LayoutDashboard,
  MessageSquare,
  Files,
  Search,
  GraduationCap,
  History,
  Settings,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Sparkles,
} from 'lucide-react'
import type { Screen } from '../types'

const items: { id: Screen; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'chat', label: 'AI assistant', icon: MessageSquare },
  { id: 'documents', label: 'Documents', icon: Files },
  { id: 'search', label: 'Semantic search', icon: Search },
  { id: 'study', label: 'Study studio', icon: GraduationCap },
  { id: 'history', label: 'History & saved', icon: History },
]

type Props = {
  active: Screen
  onNavigate: (screen: Screen) => void
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({ active, onNavigate, collapsed, onToggle }: Props) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo"><BrainCircuit size={22} /></div>
        {!collapsed && (
          <div className="sidebar-brand-copy">
            <strong>knowledge<span>ai</span></strong>
            <small>PERSONAL KNOWLEDGE</small>
          </div>
        )}
        <button className="icon-button sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <button className="new-chat-button" onClick={() => onNavigate('chat')}>
        <Plus size={17} />
        {!collapsed && <span>New conversation</span>}
      </button>

      <div className="sidebar-section-label">{!collapsed && 'WORKSPACE'}</div>
      <nav className="sidebar-nav">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${active === id ? 'nav-item-active' : ''}`}
            onClick={() => onNavigate(id)}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
            {!collapsed && id === 'chat' && <span className="nav-live-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-divider" />
      <div className="sidebar-section-label">{!collapsed && 'PREFERENCES'}</div>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${active === 'settings' ? 'nav-item-active' : ''}`}
          onClick={() => onNavigate('settings')}
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </button>
        <button
          className={`nav-item ${active === 'help' ? 'nav-item-active' : ''}`}
          onClick={() => onNavigate('help')}
          title={collapsed ? 'Help & feedback' : undefined}
        >
          <CircleHelp size={18} />
          {!collapsed && <span>Help & feedback</span>}
        </button>
      </nav>

      <div className="sidebar-spacer" />

      <div className="sidebar-upgrade">
        <div className="upgrade-icon"><Sparkles size={18} /></div>
        {!collapsed && (
          <>
            <strong>Your knowledge, amplified.</strong>
            <p>Keep your documents organized and make every question count.</p>
            <button onClick={() => onNavigate('settings')}>Workspace settings <span>↗</span></button>
          </>
        )}
      </div>

      <div className="sidebar-profile">
        <div className="avatar">H</div>
        {!collapsed && (
          <div className="profile-copy">
            <strong>Workspace owner</strong>
            <small>Personal workspace</small>
          </div>
        )}
      </div>
    </aside>
  )
}
