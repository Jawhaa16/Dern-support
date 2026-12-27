import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Bell, ChevronDown, LayoutDashboard, Wrench, ClipboardList, BookOpen,
  Package, BarChart3, MessageSquare, CalendarDays, LogOut, Menu, X, MonitorCog,
} from 'lucide-react'

const navByRole = {
  customer: [
    ['/customer/dashboard', LayoutDashboard, 'Хяналтын самбар'],
    ['/customer/request', ClipboardList, 'Шинэ хүсэлт'],
    ['/customer/repairs', Wrench, 'Миний засварууд'],
    ['/knowledge-base', BookOpen, 'Мэдлэгийн сан'],
  ],
  technician: [
    ['/technician/dashboard', LayoutDashboard, 'Хяналтын самбар'],
    ['/technician/dashboard', ClipboardList, 'Миний ажил'],
    ['/technician/dashboard', CalendarDays, 'Өдрийн хуваарь'],
    ['/inventory', Package, 'Сэлбэг хэрэгсэл'],
    ['/knowledge-base', BookOpen, 'Мэдлэгийн сан'],
  ],
  manager: [
    ['/manager/dashboard', LayoutDashboard, 'Хяналтын самбар'],
    ['/customer/request', ClipboardList, 'Дэмжлэгийн хүсэлт'],
    ['/technician/dashboard', Wrench, 'Ажилууд'],
    ['/inventory', Package, 'Бараа материал'],
    ['/manager/dashboard', BarChart3, 'Тайлан'],
    ['/manager/dashboard', MessageSquare, 'Үйлчлүүлэгчийн санал'],
  ],
}

export function Logo({ compact = false }) {
  return (
    <div className="brand">
      <span className="brand-mark"><MonitorCog size={compact ? 22 : 26} /></span>
      {!compact && <div><strong>Dern-Support</strong><small>IT &amp; Засварын удирдлага</small></div>}
    </div>
  )
}

export function AppLayout({ title, role = 'customer', children }) {
  const [open, setOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const links = navByRole[role]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand"><Logo /><button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="Close navigation"><X /></button></div>
        <nav className="side-nav" aria-label="Үндсэн навигац">
          {links.map(([to, Icon, label]) => (
            <NavLink key={label} to={to} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? 'active' : ''}>
              <Icon size={20} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="side-logout" onClick={() => navigate('/login')}><LogOut size={20} />Гарах</button>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setOpen(true)} aria-label="Навигац нээх"><Menu /></button>
            <h1>{title}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button notification-button" aria-label="Мэдэгдэл"><Bell /><span /></button>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}>
                <span className="avatar">BA</span><span className="profile-name">Bold-Ariun</span><ChevronDown size={17} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <strong>Интерфейс харах</strong>
                  <button onClick={() => navigate('/customer/dashboard')}>Үйлчлүүлэгч</button>
                  <button onClick={() => navigate('/technician/dashboard')}>Техникч</button>
                  <button onClick={() => navigate('/inventory')}>Бараа материал</button>
                  <button onClick={() => navigate('/manager/dashboard')}>Менежер</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  )
}
