import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import PixelAvatar from '../components/pixel/PixelAvatar'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function ActivityPage() {
  const { activeWorkspace } = useWorkspace()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [activities, setActivities] = useState([])
  const [roleMap, setRoleMap] = useState({})
  const [loading, setLoading] = useState(true)

  useOvergrowth(loading ? null : activities.length)

  const fetchActivities = async () => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }
    try {
      const [actRes, memRes] = await Promise.all([
        api.get(`/activities/workspace/${activeWorkspace._id}`),
        api.get(`/workspaces/${activeWorkspace._id}/members`).catch(() => ({ data: [] })),
      ])
      setActivities(actRes.data)
      const map = {}
      ;(memRes.data || []).forEach((m) => {
        const uid = m.userId?._id || m.userId
        if (uid) map[uid] = m.role
      })
      setRoleMap(map)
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
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            ACTIVITY AUDIT LOG
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Chronological audit trail for{' '}
            <span className="text-[#1DB954]">{activeWorkspace.name}</span>
          </p>
        </div>

        <button
          onClick={fetchActivities}
          className="px-3.5 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Clock className="w-3.5 h-3.5 text-[#1DB954]" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton type="list" count={5} />
      ) : activities.length === 0 ? (
        <EmptyState
          title="No Activity Recorded"
          description="As team members create projects, update tasks, and post comments, logs will appear here."
        />
      ) : (
        <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-3 font-mono text-xs">
          {activities.map((act) => {
            const actorId = act.actorId?._id || act.actorId
            return (
              <div
                key={act._id}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/40 transition"
              >
                <PixelAvatar
                  seed={act.actorId?.avatarSeed || act.actorId?.name || 'miner'}
                  role={roleMap[actorId] || ''}
                  size={34}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[#EAEFEA] flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-[#1DB954]">
                      {act.actorId?.name || 'Collaborator'}
                    </span>
                    <span className="text-[#8F9E94]">{act.action}</span>
                    {act.entityType && (
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-[#121614] border border-[#242E28] text-[#8F9E94]">
                        {act.entityType}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#8F9E94] mt-1.5 flex items-center gap-1.5">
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
            )
          })}
        </div>
      )}
    </div>
  )
}
