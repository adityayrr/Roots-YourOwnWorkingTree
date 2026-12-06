import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  Kanban,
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
import { useOvergrowthState } from '../context/OvergrowthContext'
import api from '../services/api'
import PixelAvatar from './pixel/PixelAvatar'
import SidebarCaveDiorama from './pixel/SidebarCaveDiorama'
import CaveVinesOverlay from './pixel/CaveVinesOverlay'

export default function Layout() {
  const { user, logout } = useAuth()
  const { activeWorkspace, fetchWorkspaces } = useWorkspace()
  const { level } = useOvergrowthState() || { level: 'trimmed' }
  const location = useLocation()
  const navigate = useNavigate()
  const [unreadCount, setUnreadCount] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [onlineCount, setOnlineCount] = useState(1)
  const [avgProgress, setAvgProgress] = useState(0)
  const [currentRole, setCurrentRole] = useState('')
  const [firstProjectId, setFirstProjectId] = useState(null)

  useEffect(() => {
    if (!activeWorkspace) {
      fetchWorkspaces()
    }
  }, [])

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

  useEffect(() => {
    let isMounted = true
    if (!activeWorkspace?._id) {
      setOnlineCount(1)
      setAvgProgress(0)
      setFirstProjectId(null)
      return
    }

    const loadWorkspaceMeta = async () => {
      try {
        const [memRes, projRes] = await Promise.all([
          api.get(`/workspaces/${activeWorkspace._id}/members`),
          api.get(`/projects/workspace/${activeWorkspace._id}`),
        ])
        if (!isMounted) return
        const members = memRes.data || []
        setOnlineCount(members.length || 1)
        const uid = user?._id || user?.id
        const me = members.find((m) => (m.userId?._id || m.userId) === uid)
        setCurrentRole(me?.role || '')
        const projects = projRes.data || []
        setFirstProjectId(projects.length > 0 ? projects[0]._id : null)
        if (projects.length > 0) {
          const avg =
            projects.reduce((sum, p) => sum + (p.progress || 0), 0) /
            projects.length
          setAvgProgress(Math.round(avg))
        } else {
          setAvgProgress(0)
        }
      } catch (err) {
        if (isMounted) {
          setOnlineCount(1)
          setAvgProgress(0)
          setFirstProjectId(null)
        }
      }
    }

    loadWorkspaceMeta()
    return () => {
      isMounted = false
    }
  }, [activeWorkspace?._id, user?._id, user?.id])

  const boardPath = firstProjectId ? `/projects/${firstProjectId}/board` : '/projects'

  const navItems = [
    { label: 'Workspace', path: '/workspaces', icon: Layers },
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', path: '/projects', icon: FolderKanban },
    { label: 'Kanban Board', path: boardPath, icon: Kanban, matchBoard: true },
    { label: 'Milestones', path: '/milestones', icon: Flag },
    { label: 'Calendar', path: '/calendar', icon: Calendar },
    { label: 'Team Members', path: '/team', icon: Users },
    { label: 'Activity', path: '/activity', icon: Activity },
    {
      label: 'Notifications',
      path: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { label: 'Settings', path: '/settings', icon: Settings },
  ]

  const isNavItemActive = (item) => {
    if (item.matchBoard) {
      return /^\/projects\/[^/]+\/board/.test(location.pathname)
    }
    if (item.path === '/projects') {
      return (
        location.pathname === '/projects' ||
        (/^\/projects\/[^/]+$/.test(location.pathname) &&
          !location.pathname.endsWith('/board'))
      )
    }
    return (
      location.pathname === item.path ||
      (item.path !== '/dashboard' &&
        item.path !== '/workspaces' &&
        location.pathname.startsWith(item.path))
    )
  }

  const activeLabel =
    navItems.find((item) => isNavItemActive(item))?.label || 'Workspace'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen text-[#EAEFEA] flex flex-col md:flex-row">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 z-40 h-screen w-64 bg-[#111513] border-r border-[#222B25] flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="px-5 py-4 border-b border-[#222B25] flex items-center justify-between shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <span className="font-brand font-extrabold text-xl tracking-[0.22em] text-[#1DB954] group-hover:text-[#1ED760] transition">
              · ROOTS ·
            </span>
          </Link>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-[#8F9E94] hover:text-[#EAEFEA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex flex-col overflow-y-auto">
          <div className="px-3 pt-3 pb-2 shrink-0">
            <Link
              to="/workspaces"
              onClick={() => setMobileMenuOpen(false)}
              className="block p-3 bg-[#161B18] rounded-xl border border-[#242E28] hover:border-[#1DB954]/45 transition group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] uppercase tracking-wider text-[#8F9E94] font-mono">
                  Active Workspace
                </span>
                <Layers className="w-3.5 h-3.5 text-[#1DB954]" />
              </div>
              <div className="font-brand font-bold text-sm tracking-wide text-[#EAEFEA] group-hover:text-[#1DB954] truncate transition">
                {activeWorkspace?.name || 'Select Workspace'}
              </div>
              {activeWorkspace?.inviteCode && (
                <div className="text-[10px] font-mono text-[#8F9E94] mt-1">
                  CODE:{' '}
                  <span className="text-[#1DB954] font-semibold">
                    {activeWorkspace.inviteCode}
                  </span>
                </div>
              )}
            </Link>
          </div>

          <nav className="px-3 py-2 space-y-1 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isNavItemActive(item)
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`relative flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono transition border ${
                    active
                      ? 'bg-[#1DB954]/15 border-[#1DB954]/45 text-[#EAEFEA] font-medium'
                      : 'border-transparent text-[#8F9E94] hover:text-[#EAEFEA] hover:bg-[#161B18]'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[#1DB954] rounded-r" />
                  )}
                  <div className="flex items-center gap-3 pl-1">
                    <Icon
                      className={`w-4 h-4 ${
                        active ? 'text-[#1DB954]' : 'text-[#8F9E94]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-[#1DB954] text-[#0A0D0B] text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none animate-dot-pulse">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto px-3 pt-2 pb-3">
            <SidebarCaveDiorama
              onlineCount={onlineCount}
              avgProgress={avgProgress}
              workspaceName={activeWorkspace?.name}
            />
          </div>
        </div>

        <div className="p-3 border-t border-[#222B25] shrink-0">
          <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-[#161B18] border border-[#242E28]">
            <Link
              to="/settings"
              className="flex items-center gap-2.5 text-xs text-[#EAEFEA] hover:text-[#1DB954] transition min-w-0"
            >
              <PixelAvatar
                seed={user?.avatarSeed || user?.name || 'roots'}
                role={currentRole}
                size={28}
                showOnlineDot={true}
              />
              <div className="min-w-0">
                <div className="truncate font-mono text-xs font-medium">
                  {user?.name || 'Account'}
                </div>
                {currentRole && (
                  <div className="text-[10px] font-mono text-[#8F9E94] uppercase">
                    {currentRole}
                  </div>
                )}
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="text-[#8F9E94] hover:text-[#E0917E] transition p-1.5 rounded hover:bg-[#121614] shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="relative h-14 bg-[#111513] border-b border-[#222B25] px-4 md:px-6 flex items-center justify-between shrink-0">
          <div className="relative z-10 flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-[#8F9E94] hover:text-[#EAEFEA]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-mono uppercase tracking-wider text-[#8F9E94] flex items-center gap-1.5">
              <span className="text-[#1DB954] animate-dot-pulse">•</span>
              <span>ROOTS</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#EAEFEA] font-semibold">{activeLabel}</span>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <Link
              to="/workspaces"
              className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-[#8F9E94] hover:text-[#EAEFEA] px-2.5 py-1 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 transition"
            >
              <Layers className="w-3.5 h-3.5 text-[#1DB954]" />
              <span>{activeWorkspace?.name || 'Workspaces'}</span>
            </Link>

            <Link
              to="/notifications"
              className="relative p-1.5 rounded-lg text-[#8F9E94] hover:text-[#EAEFEA] bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#1DB954] border-2 border-[#111513] animate-dot-pulse" />
              )}
            </Link>

            <Link to="/settings" className="flex items-center">
              <PixelAvatar
                seed={user?.avatarSeed || user?.name || 'user'}
                role={currentRole}
                size={30}
                showOnlineDot={true}
              />
            </Link>
          </div>
        </header>

        <div className="relative flex-1 overflow-hidden flex flex-col">
          <CaveVinesOverlay variant="adaptive" level={level} />
          <main className="relative z-10 flex-1 px-6 md:px-10 lg:px-14 pt-8 pb-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
