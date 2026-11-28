import { useState, useEffect } from 'react'
import {
  Bell,
  CheckCheck,
  Check,
  Clock,
  MessageSquare,
  CheckSquare,
  Info,
} from 'lucide-react'
import api from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data)
    } catch (err) {
      showToast('Failed to load notifications', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`)
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      )
      showToast('Notification marked as read')
    } catch (err) {
      showToast('Failed to update notification', 'error')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      showToast('All notifications marked as read')
    } catch (err) {
      showToast('Failed to update notifications', 'error')
    }
  }

  const getIcon = (type) => {
    if (type?.includes('comment'))
      return <MessageSquare className="w-4 h-4 text-accent" />
    if (type?.includes('task'))
      return <CheckSquare className="w-4 h-4 text-accent" />
    return <Info className="w-4 h-4 text-accent" />
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            NOTIFICATIONS
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Personal task alerts, mentions, and chamber updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-3.5 py-1.5 rounded bg-surface border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition flex items-center gap-2 self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-accent" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="All Caught Up"
          description="You have no notifications in your cavern mailbox right now."
        />
      ) : (
        <div className="space-y-3 font-mono text-xs">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-lg bg-surface border transition flex items-start justify-between gap-4 ${
                !n.isRead
                  ? 'border-l-4 border-l-accent border-border bg-surfaceLight/30'
                  : 'border-border opacity-75'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded bg-surfaceLight border border-border flex items-center justify-center shrink-0 mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-textPrimary font-medium text-xs leading-relaxed">
                    {n.message}
                  </p>
                  <div className="text-[11px] text-textSecondary mt-1 flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    <span>
                      {new Date(n.createdAt).toLocaleDateString()} at{' '}
                      {new Date(n.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => handleMarkAsRead(n._id)}
                  className="px-2 py-1 rounded bg-surfaceLight border border-border hover:border-accent text-[11px] text-accent transition flex items-center gap-1 shrink-0"
                  title="Mark as Read"
                >
                  <Check className="w-3 h-3" />
                  <span className="hidden sm:inline">Read</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
