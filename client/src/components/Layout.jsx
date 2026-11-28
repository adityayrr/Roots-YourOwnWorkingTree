import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  Flag,
  Calendar,
  Users,
  Activity,
  Bell,
  Settings,
  LogOut,
  Layers,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import PixelAvatar from './PixelAvatar'
import Terrarium from './Terrarium'
import VineDecoration from './VineDecoration'

export default function Layout() {
  const { user, logout } = useAuth()
  const { activeWorkspace } = useWorkspace()
  const location = useLocation()
  const navigate = useNavigate()
  const [unreadCount, setUnreadCount] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [onlineCount, setOnlineCount] = useState(3)

  useEffect(() => {
    let isMounted = true
    const checkNotifications = async () => {
      try {
        const res = await api.get('/notifications')
        if (isMounted) {
          const unread = (res.data || []).filter((n) => !n.isRead).length
          setUnreadCount(unread)
        }
      } catch (err) {
        if (isMounted) setUnreadCount(0)
      }
    }
    checkNotifications()
    const timer = setInterval(checkNotifications, 30000)
    return () => {
      isMounted = false
      clearInterval(timer)
    }
  }, [location.pathname])

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', path: '/projects', icon: FolderKanban },
    { label: 'Milestones', path: '/milestones', icon: Flag },
    { label: 'Calendar', path: '/calendar', icon: Calendar },
    { label: 'Team', path: '/team', icon: Users },
    { label: 'Activity', path: '/activity', icon: Activity },
    {
      label: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { label: 'Settings', path: '/settings', icon: Settings },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-canvas text-textPrimary flex flex-col md:flex-row">
      <aside
        className={`fixed md:sticky top-0 z-40 h-screen w-64 bg-surface border-r border-border flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2 group">
              <span className="font-brand text-2xl tracking-widest text-accent font-bold group-hover:text-accentHover transition">
                ROOTS
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-surfaceLight border border-border text-textSecondary">
                v1.0
              </span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden text-textSecondary hover:text-textPrimary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-3 mx-3 my-3 bg-surfaceLight rounded-lg border border-border">
            <div className="text-[10px] uppercase tracking-wider text-textSecondary font-mono mb-1">
              Active Workspace
            </div>
            <div className="flex items-center justify-between">
              <div className="font-medium text-sm text-textPrimary truncate mr-2">
                {activeWorkspace?.name || 'No Workspace'}
              </div>
              <Link
                to="/workspaces"
                className="text-textSecondary hover:text-accent transition p-1"
                title="Switch Workspace"
              >
                <Layers className="w-4 h-4" />
              </Link>
            </div>
            {activeWorkspace?.inviteCode && (
              <div className="text-[11px] font-mono text-textSecondary mt-1">
                Code: <span className="text-accent">{activeWorkspace.inviteCode}</span>
              </div>
            )}
          </div>

          <nav className="px-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                location.pathname === item.path ||
                (item.path !== '/dashboard' &&
                  location.pathname.startsWith(item.path))
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded text-xs font-mono transition ${
                    isActive
                      ? 'bg-accent/10 text-accent font-medium border-l-2 border-accent'
                      : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceLight'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-accent text-canvas text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-border flex flex-col gap-3">
          <Terrarium memberCount={onlineCount} />
          <div className="flex items-center justify-between px-2 pt-1">
            <Link
              to="/settings"
              className="flex items-center gap-2 text-xs text-textSecondary hover:text-textPrimary transition"
            >
              <PixelAvatar seed={user?.avatarSeed || 'roots'} size={28} online={true} />
              <span className="truncate max-w-[100px]">{user?.name || 'Account'}</span>
            </Link>
            <button
              onClick={handleLogout}
              className="text-textSecondary hover:text-priorityHigh transition p-1.5 rounded"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="relative h-14 bg-surface border-b border-border px-4 md:px-6 flex items-center justify-between">
          <div className="absolute top-0 left-0 right-0 h-2 overflow-hidden pointer-events-none opacity-40">
            <VineDecoration />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-textSecondary hover:text-textPrimary"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono uppercase tracking-wider text-textSecondary flex items-center gap-1.5">
              <span>ROOTS</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-textPrimary font-semibold">
                {navItems.find(
                  (n) =>
                    location.pathname === n.path ||
                    (n.path !== '/dashboard' &&
                      location.pathname.startsWith(n.path))
                )?.label || 'Workspace'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/workspaces"
              className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-textSecondary hover:text-textPrimary px-2.5 py-1 rounded bg-surfaceLight border border-border hover:border-accent transition"
            >
              <Layers className="w-3.5 h-3.5 text-accent" />
              <span>{activeWorkspace?.name || 'Workspaces'}</span>
            </Link>

            <Link
              to="/notifications"
              className="relative p-1.5 rounded text-textSecondary hover:text-textPrimary hover:bg-surfaceLight transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent" />
              )}
            </Link>

            <Link to="/settings" className="flex items-center gap-2">
              <PixelAvatar seed={user?.avatarSeed || 'user'} size={28} online={true} />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
