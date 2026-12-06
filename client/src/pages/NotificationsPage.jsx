import { useState, useEffect } from 'react'
import {
  CheckCheck,
  Check,
  Clock,
  MessageSquare,
  CheckSquare,
  Info,
} from 'lucide-react'
import api from '../services/api'
import { useOvergrowth } from '../context/OvergrowthContext'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  useOvergrowth(loading ? null : notifications.length)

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
      return <MessageSquare className="w-4 h-4 text-[#1DB954]" />
    if (type?.includes('task'))
      return <CheckSquare className="w-4 h-4 text-[#1DB954]" />
    return <Info className="w-4 h-4 text-[#1DB954]" />
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            NOTIFICATIONS
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Personal task alerts, mentions, and chamber updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-3.5 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954] text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-2 self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 text-[#1DB954]" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton type="list" count={4} />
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
              className={`p-4 rounded-xl bg-[#161B18] border transition flex items-start justify-between gap-4 ${
                !n.isRead
                  ? 'border-[#242E28] border-l-[3px] border-l-[#1DB954]'
                  : 'border-[#242E28] opacity-70'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-lg bg-[#121614] border border-[#242E28] flex items-center justify-center shrink-0">
                  {getIcon(n.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[#EAEFEA] font-medium text-xs leading-relaxed">
                    {n.message}
                  </p>
                  <div className="text-[11px] text-[#8F9E94] mt-1.5 flex items-center gap-1.5">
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
                  className="px-2.5 py-1.5 rounded-lg bg-[#121614] border border-[#242E28] hover:border-[#1DB954] text-[11px] text-[#1DB954] transition flex items-center gap-1 shrink-0"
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
