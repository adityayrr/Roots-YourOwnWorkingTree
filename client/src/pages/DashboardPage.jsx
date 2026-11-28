import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderKanban,
  CheckSquare,
  AlertTriangle,
  Trophy,
  ArrowRight,
  Clock,
  Activity,
  Layers,
  Calendar as CalendarIcon,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import XPBar from '../components/XPBar'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import PixelAvatar from '../components/PixelAvatar'

export default function DashboardPage() {
  const { activeWorkspace } = useWorkspace()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }

    setLoading(true)
    api
      .get(`/dashboard/workspace/${activeWorkspace._id}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [activeWorkspace?._id])

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select an existing cavern chamber or establish a new workspace to view your project dashboard."
        actionText="View Workspaces"
        onAction={() => (window.location.href = '/workspaces')}
      />
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton count={4} />
      </div>
    )
  }

  const statCards = [
    {
      label: 'Active Projects',
      value: data?.projects?.length || 0,
      icon: FolderKanban,
      color: 'text-accent',
      link: '/projects',
    },
    {
      label: 'My Tasks',
      value: data?.myTasksCount || 0,
      icon: CheckSquare,
      color: 'text-accent',
      link: '/projects',
    },
    {
      label: 'Overdue Tasks',
      value: data?.overdueTasksCount || 0,
      icon: AlertTriangle,
      color: 'text-priorityHigh',
      link: '/calendar',
    },
    {
      label: 'Completed Tasks',
      value: data?.completedTasks || 0,
      icon: Trophy,
      color: 'text-accent',
      link: '/projects',
    },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            WORKSPACE DASHBOARD
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Chamber overview for{' '}
            <span className="text-accent font-medium">
              {activeWorkspace.name}
            </span>
          </p>
        </div>

        <Link
          to="/projects"
          className="self-start sm:self-auto px-3.5 py-2 rounded bg-surface border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition flex items-center gap-2"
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
              className="p-5 rounded-lg bg-surface border border-border hover:border-accent/40 transition flex items-center justify-between group"
            >
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-textSecondary mb-1">
                  {card.label}
                </div>
                <div className="font-brand text-3xl font-bold text-textPrimary">
                  {card.value}
                </div>
              </div>
              <div
                className={`w-10 h-10 rounded bg-surfaceLight border border-border flex items-center justify-center ${card.color} group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
                <FolderKanban className="w-4 h-4 text-accent" />
                <span>PROJECT COMPLETION (XP)</span>
              </h2>
              <Link
                to="/projects"
                className="text-xs font-mono text-textSecondary hover:text-accent transition flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {(!data?.projects || data.projects.length === 0) ? (
              <p className="font-mono text-xs text-textSecondary py-4 text-center">
                No active projects found in this workspace.
              </p>
            ) : (
              <div className="space-y-5">
                {data.projects.map((proj) => (
                  <div
                    key={proj._id}
                    className="p-4 rounded bg-surfaceLight border border-border space-y-2 hover:border-accent/30 transition"
                  >
                    <div className="flex items-center justify-between">
                      <Link
                        to={`/projects/${proj._id}/board`}
                        className="font-brand text-sm text-textPrimary hover:text-accent transition font-semibold"
                      >
                        {proj.name}
                      </Link>
                      <div className="flex items-center gap-2 text-xs font-mono text-textSecondary">
                        <span>
                          {proj.completedTasks} / {proj.totalTasks} tasks
                        </span>
                        <Link
                          to={`/projects/${proj._id}/board`}
                          className="px-2 py-0.5 rounded bg-surface border border-border text-[11px] text-accent hover:border-accent transition"
                        >
                          Board
                        </Link>
                      </div>
                    </div>
                    <XPBar percentage={proj.progress || 0} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-accent" />
                <span>TASKS ASSIGNED TO ME</span>
              </h2>
              <span className="text-xs font-mono text-textSecondary">
                {data?.myTasks?.length || 0} assigned
              </span>
            </div>

            {(!data?.myTasks || data.myTasks.length === 0) ? (
              <p className="font-mono text-xs text-textSecondary py-4 text-center">
                You have no pending tasks assigned in this workspace.
              </p>
            ) : (
              <div className="space-y-2">
                {data.myTasks.slice(0, 6).map((task) => (
                  <div
                    key={task._id}
                    className="p-3 rounded bg-surfaceLight border border-border flex items-center justify-between gap-4 font-mono text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <PriorityBadge priority={task.priority} />
                      <span className="text-textPrimary font-medium truncate">
                        {task.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {task.dueDate && (
                        <span className="text-[11px] text-textSecondary flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
            <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-accent" />
              <span>UPCOMING DEADLINES</span>
            </h2>

            {(!data?.upcomingDeadlines || data.upcomingDeadlines.length === 0) ? (
              <p className="font-mono text-xs text-textSecondary py-4 text-center">
                No deadlines in the next 7 days.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.upcomingDeadlines.slice(0, 5).map((t) => (
                  <div
                    key={t._id}
                    className="p-3 rounded bg-surfaceLight border border-border space-y-1 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-textPrimary font-medium truncate mr-2">
                        {t.title}
                      </span>
                      <PriorityBadge priority={t.priority} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-textSecondary">
                      <span>{t.projectId?.name || 'Project'}</span>
                      <span className="text-accent">
                        {new Date(t.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-lg bg-surface border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent" />
                <span>RECENT ACTIVITY</span>
              </h2>
              <Link
                to="/activity"
                className="text-xs font-mono text-textSecondary hover:text-accent transition"
              >
                View all
              </Link>
            </div>

            {(!data?.recentActivity || data.recentActivity.length === 0) ? (
              <p className="font-mono text-xs text-textSecondary py-4 text-center">
                No recent activity recorded.
              </p>
            ) : (
              <div className="space-y-3 font-mono text-xs">
                {data.recentActivity.slice(0, 6).map((act) => (
                  <div
                    key={act._id}
                    className="flex items-start gap-3 p-2 rounded hover:bg-surfaceLight transition"
                  >
                    <PixelAvatar
                      seed={act.actorId?.avatarSeed || 'user'}
                      size={24}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-textPrimary text-xs truncate">
                        <span className="font-semibold">
                          {act.actorId?.name || 'User'}
                        </span>{' '}
                        <span className="text-textSecondary">{act.action}</span>
                      </div>
                      <div className="text-[10px] text-textSecondary mt-0.5">
                        {new Date(act.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
