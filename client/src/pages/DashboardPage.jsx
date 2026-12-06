import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  Trophy,
  ArrowRight,
  Clock,
  Activity,
  Calendar as CalendarIcon,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import XpProgressBar from '../components/pixel/XpProgressBar'
import PixelAvatar from '../components/pixel/PixelAvatar'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'

export default function DashboardPage() {
  const { activeWorkspace } = useWorkspace()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [roleMap, setRoleMap] = useState({})
  const [loading, setLoading] = useState(true)

  const dashboardCount = loading
    ? null
    : Math.max(6, (data?.projects?.length || 0) + (data?.upcomingDeadlines?.length || 0))
  useOvergrowth(dashboardCount)

  useEffect(() => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }

    setLoading(true)
    Promise.all([
      api.get(`/dashboard/workspace/${activeWorkspace._id}`),
      api.get(`/workspaces/${activeWorkspace._id}/members`).catch(() => ({ data: [] })),
    ])
      .then(([dashRes, memRes]) => {
        setData(dashRes.data)
        const map = {}
        ;(memRes.data || []).forEach((m) => {
          const uid = m.userId?._id || m.userId
          if (uid) map[uid] = m.role
        })
        setRoleMap(map)
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [activeWorkspace?._id])

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select an existing cavern chamber or establish a new workspace to view your project dashboard."
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <LoadingSkeleton count={4} />
      </div>
    )
  }

  const statCards = [
    {
      label: 'Active Projects',
      value: data?.projects?.length || 0,
      icon: FolderKanban,
      color: 'text-[#1DB954]',
      link: '/projects',
    },
    {
      label: 'Tasks Assigned',
      value: data?.myTasksCount || 0,
      icon: CheckSquare,
      color: 'text-[#1DB954]',
      link: '/projects',
    },
    {
      label: 'Overdue Tasks',
      value: data?.overdueTasksCount || 0,
      icon: AlertTriangle,
      color: 'text-[#E0917E]',
      link: '/calendar',
    },
    {
      label: 'Completed',
      value: data?.completedTasks || 0,
      icon: Trophy,
      color: 'text-[#1DB954]',
      link: '/projects',
    },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            WORKSPACE DASHBOARD
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Chamber overview for{' '}
            <span className="text-[#1DB954] font-medium">
              {activeWorkspace.name}
            </span>
          </p>
        </div>

        <Link
          to="/projects"
          className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-2"
        >
          <span>All Projects</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon
          return (
            <Link
              key={i}
              to={card.link}
              className="p-5 rounded-xl bg-[#161B18] border border-[#242E28] hover:-translate-y-0.5 hover:border-[#1DB954]/50 transition-all duration-150 flex items-center justify-between group"
            >
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#8F9E94] mb-1.5">
                  {card.label}
                </div>
                <div className="font-brand font-extrabold text-4xl text-[#EAEFEA] tracking-wider">
                  {card.value}
                </div>
              </div>
              <div
                className={`w-11 h-11 rounded-lg bg-[#121614] border border-[#242E28] flex items-center justify-center ${card.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#242E28]">
              <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-[#1DB954]" />
                <span>PROJECT PROGRESS</span>
              </h2>
              <Link
                to="/projects"
                className="text-xs font-mono text-[#8F9E94] hover:text-[#1DB954] transition flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {!data?.projects || data.projects.length === 0 ? (
              <p className="font-mono text-xs text-[#8F9E94] py-4 text-center">
                No active projects found in this workspace.
              </p>
            ) : (
              <div className="space-y-4">
                {data.projects.map((proj) => (
                  <div
                    key={proj._id}
                    className="p-4 rounded-xl bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/45 transition space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        to={`/projects/${proj._id}/board`}
                        className="font-brand font-bold text-base text-[#EAEFEA] hover:text-[#1DB954] transition tracking-wide uppercase"
                      >
                        {proj.name}
                      </Link>
                      <div className="flex items-center gap-2.5 text-xs font-mono text-[#8F9E94]">
                        <span>
                          {proj.completedTasks} / {proj.totalTasks} tasks
                        </span>
                        <Link
                          to={`/projects/${proj._id}/board`}
                          className="px-2.5 py-1 rounded bg-[#121614] border border-[#242E28] text-[11px] text-[#1DB954] hover:border-[#1DB954] transition"
                        >
                          Board
                        </Link>
                      </div>
                    </div>
                    <XpProgressBar percentage={proj.progress || 0} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#242E28]">
              <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#1DB954]" />
                <span>TASKS ASSIGNED TO ME</span>
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#161B18] border border-[#242E28] text-[#8F9E94]">
                {data?.myTasks?.length || 0} assigned
              </span>
            </div>

            {!data?.myTasks || data.myTasks.length === 0 ? (
              <p className="font-mono text-xs text-[#8F9E94] py-4 text-center">
                You have no pending tasks assigned in this workspace.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.myTasks.slice(0, 6).map((task) => (
                  <Link
                    key={task._id}
                    to={task.projectId?._id ? `/projects/${task.projectId._id}/board` : '/projects'}
                    className="p-3.5 rounded-lg bg-[#161B18] border border-[#242E28] hover:-translate-y-0.5 hover:border-[#1DB954]/50 transition-all duration-150 flex items-center justify-between gap-4 font-mono text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PriorityBadge priority={task.priority} />
                      <span className="text-[#EAEFEA] font-medium truncate">
                        {task.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {task.dueDate && (
                        <span className="text-[11px] text-[#8F9E94] hidden sm:flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      <StatusBadge status={task.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
            <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2 pb-3 border-b border-[#242E28]">
              <CalendarIcon className="w-4 h-4 text-[#1DB954]" />
              <span>UPCOMING DEADLINES</span>
            </h2>

            {!data?.upcomingDeadlines || data.upcomingDeadlines.length === 0 ? (
              <p className="font-mono text-xs text-[#8F9E94] py-4 text-center">
                No deadlines in the next 7 days.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.upcomingDeadlines.slice(0, 5).map((t) => (
                  <div
                    key={t._id}
                    className="p-3 rounded-lg bg-[#161B18] border border-[#242E28] space-y-1.5 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#EAEFEA] font-medium truncate">
                        {t.title}
                      </span>
                      <PriorityBadge priority={t.priority} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#8F9E94]">
                      <span>{t.projectId?.name || 'Project'}</span>
                      <span className="text-[#1DB954]">
                        {new Date(t.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#242E28]">
              <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#1DB954]" />
                <span>RECENT ACTIVITY</span>
              </h2>
              <Link
                to="/activity"
                className="text-xs font-mono text-[#8F9E94] hover:text-[#1DB954] transition"
              >
                View all
              </Link>
            </div>

            {!data?.recentActivity || data.recentActivity.length === 0 ? (
              <p className="font-mono text-xs text-[#8F9E94] py-4 text-center">
                No recent activity recorded.
              </p>
            ) : (
              <div className="space-y-2.5 font-mono text-xs">
                {data.recentActivity.slice(0, 6).map((act) => {
                  const actorId = act.actorId?._id || act.actorId
                  return (
                    <div
                      key={act._id}
                      className="flex items-start gap-3 p-2.5 rounded-lg bg-[#161B18] border border-[#242E28]"
                    >
                      <PixelAvatar
                        seed={act.actorId?.avatarSeed || act.actorId?.name || 'user'}
                        role={roleMap[actorId] || ''}
                        size={28}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[#EAEFEA] text-xs leading-snug">
                          <span className="font-semibold text-[#1DB954]">
                            {act.actorId?.name || 'User'}
                          </span>{' '}
                          <span className="text-[#8F9E94]">{act.action}</span>
                        </div>
                        <div className="text-[10px] text-[#8F9E94] mt-1">
                          {new Date(act.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
