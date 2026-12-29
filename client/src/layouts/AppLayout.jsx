import { useEffect, useState } from 'react'
import { notificationService } from '../services/notificationService.js'
import usePolling from '../services/usePolling.js'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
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
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const links = navByRole[role]
  const refreshNotifications = async () => {
    try {
      const response = await notificationService.list()
      setNotifications(response.data?.notifications || [])
      setUnreadCount(response.data?.unread || 0)
    } catch (_) {}
  }
  useEffect(() => { refreshNotifications() }, [])
  usePolling(refreshNotifications, 15000)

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
        <button className="side-logout" onClick={async () => { await logout(); navigate('/login') }}><LogOut size={20} />Гарах</button>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button menu-button" onClick={() => setOpen(true)} aria-label="Навигац нээх"><Menu /></button>
            <h1>{title}</h1>
          </div>
          <div className="top-actions">
            <div className="notification-wrap">
              <button className="icon-button notification-button" aria-label="Мэдэгдэл" aria-expanded={notificationOpen} onClick={() => setNotificationOpen(!notificationOpen)}><Bell />{unreadCount > 0 && <span>{unreadCount}</span>}</button>
              {notificationOpen && <div className="notification-menu"><div className="notification-menu-header"><strong>Мэдэгдэл</strong><button className="text-button" onClick={async()=>{await notificationService.readAll();await refreshNotifications()}}>Бүгдийг уншсан</button></div>{notifications.length ? notifications.map(item => <button className="notification-item" key={item.id} onClick={async()=>{await notificationService.read(item.id);await refreshNotifications();}}><span className={item.is_read?'':'unread'}><strong>{item.title}</strong><small>{item.message}</small></span></button>) : <p className="empty-notification">Мэдэгдэл алга.</p>}</div>}
            </div>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}>
                <span className="avatar">{(user?.fullName || 'User').split(' ').map(part => part[0]).join('').slice(0,2).toUpperCase()}</span><span className="profile-name">{user?.fullName || 'User'}</span><ChevronDown size={17} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <strong>{user?.role || 'Account'}</strong>
                  <button onClick={async () => { await logout(); navigate('/login') }}>Sign out</button>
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
