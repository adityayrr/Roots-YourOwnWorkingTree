import { useState, useEffect } from 'react'
import { Activity, Clock, ShieldCheck, Layers } from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import PixelAvatar from '../components/PixelAvatar'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function ActivityPage() {
  const { activeWorkspace } = useWorkspace()
  const { showToast } = useToast()
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchActivities = async () => {
    if (!activeWorkspace?._id) return
    try {
      const res = await api.get(`/activities/workspace/${activeWorkspace._id}`)
      setActivities(res.data)
    } catch (err) {
      showToast('Failed to load activity logs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActivities()
  }, [activeWorkspace?._id])

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select a workspace to view audit and activity logs."
        actionText="View Workspaces"
        onAction={() => (window.location.href = '/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            ACTIVITY AUDIT LOG
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Chronological audit trail for{' '}
            <span className="text-accent">{activeWorkspace.name}</span>
          </p>
        </div>

        <button
          onClick={fetchActivities}
          className="px-3 py-1.5 rounded bg-surface border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : activities.length === 0 ? (
        <EmptyState
          title="No Activity Recorded"
          description="As team members create projects, update tasks, and post comments, logs will appear here."
        />
      ) : (
        <div className="p-5 rounded-xl bg-surface border border-border">
          <div className="space-y-4 font-mono text-xs">
            {activities.map((act) => (
              <div
                key={act._id}
                className="flex items-start gap-3.5 p-3 rounded-lg bg-surfaceLight/50 border border-border hover:border-accent/30 transition"
              >
                <PixelAvatar
                  seed={act.actorId?.avatarSeed || 'miner'}
                  size={32}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-textPrimary flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-accent">
                      {act.actorId?.name || 'Collaborator'}
                    </span>
                    <span className="text-textSecondary">{act.action}</span>
                    {act.entityType && (
                      <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-surface border border-border text-textSecondary">
                        {act.entityType}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-textSecondary mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>
                      {new Date(act.timestamp).toLocaleDateString()} at{' '}
                      {new Date(act.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
