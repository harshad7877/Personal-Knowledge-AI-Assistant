
import { useCallback, useEffect, useState } from 'react'
import {
  LayoutDashboard,
  MessageSquare,
  Files,
  Search,
  GraduationCap,
  History,
  Settings,
  CircleHelp,
} from 'lucide-react'
import type { Screen } from './types'
// import Sidebar from './components/Sidebar'
// import Topbar from './components/Topbar'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import Documents from './pages/Documents'
import SearchPage from './pages/Search'
import StudyStudio from './pages/StudyStudio'
import HistoryPage from './pages/History'
import SettingsPage from './pages/Settings'
import HelpPage from './pages/Help'
import './Workspace.css'
import Sidebar from './comonents/Sidebar'
import Topbar from './comonents/Topbar'

const metadata: Record<Screen, { title: string; subtitle: string; icon: typeof LayoutDashboard }> = {
  dashboard: { title: 'Overview', subtitle: 'Your personal knowledge, at a glance.', icon: LayoutDashboard },
  chat: { title: 'AI assistant', subtitle: 'Ask questions and explore your documents.', icon: MessageSquare },
  documents: { title: 'Documents', subtitle: 'Manage the sources behind your knowledge.', icon: Files },
  search: { title: 'Semantic search', subtitle: 'Find information by meaning, not only keywords.', icon: Search },
  study: { title: 'Study studio', subtitle: 'Turn your documents into useful study material.', icon: GraduationCap },
  history: { title: 'History & saved', subtitle: 'Keep useful ideas close at hand.', icon: History },
  settings: { title: 'Settings', subtitle: 'Shape your workspace to fit the way you work.', icon: Settings },
  help: { title: 'Help & feedback', subtitle: 'Find answers and share feedback.', icon: CircleHelp },
}

export default function Workspace() {
  const [active, setActive] = useState<Screen>('dashboard')
  const [collapsed, setCollapsed] = useState(false)

  const navigate = useCallback((screen: Screen) => {
    setActive(screen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    function handleNavigate(event: Event) {
      const detail = (event as CustomEvent<Screen>).detail
      if (detail && detail in metadata) navigate(detail)
    }

    function handleHome() {
      navigate('dashboard')
    }

    function handleKeys(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        navigate('search')
      }
    }

    window.addEventListener('knowledge-navigate', handleNavigate)
    window.addEventListener('knowledge-home', handleHome)
    window.addEventListener('keydown', handleKeys)

    return () => {
      window.removeEventListener('knowledge-navigate', handleNavigate)
      window.removeEventListener('knowledge-home', handleHome)
      window.removeEventListener('keydown', handleKeys)
    }
  }, [navigate])

  const page = (() => {
    switch (active) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />
      case 'chat': return <Chat />
      case 'documents': return <Documents />
      case 'search': return <SearchPage />
      case 'study': return <StudyStudio />
      case 'history': return <HistoryPage onOpenChat={() => navigate('chat')} />
      case 'settings': return <SettingsPage />
      case 'help': return <HelpPage />
    }
  })()

  return (
    <main className="workspace-shell">
      <Sidebar
        active={active}
        onNavigate={navigate}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
      />

      <section className={`workspace-main ${collapsed ? 'workspace-main-wide' : ''}`}>
        <Topbar
          title={metadata[active].title}
          subtitle={metadata[active].subtitle}
          onSearch={() => navigate('search')}
        />
        <div className="workspace-content" key={active}>
          {page}
        </div>
        <footer className="workspace-footer">
          <span>Knowledge AI <i /> Your knowledge, made useful.</span>
          <span><span className="footer-status-dot" /> Personal knowledge workspace</span>
        </footer>
      </section>
    </main>
  )
}
