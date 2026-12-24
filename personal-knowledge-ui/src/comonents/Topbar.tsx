
import { Bell, Search, Command } from 'lucide-react'

type Props = {
  title: string
  subtitle: string
  onSearch: () => void
}

export default function Topbar({ title, subtitle, onSearch }: Props) {
  return (
    <header className="workspace-topbar">
      <div className="topbar-heading">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <div className="topbar-actions">
        <button className="global-search" onClick={onSearch}>
          <Search size={16} />
          <span>Search your knowledge...</span>
          <kbd><Command size={11} /> K</kbd>
        </button>
        <button className="icon-button notification-button" title="Notifications">
          <Bell size={18} />
          <span />
        </button>
        <div className="avatar topbar-avatar">H</div>
      </div>
    </header>
  )
}
