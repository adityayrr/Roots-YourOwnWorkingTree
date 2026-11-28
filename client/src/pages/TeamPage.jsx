import { useState, useEffect } from 'react'
import {
  Users,
  Copy,
  Check,
  Shield,
  Trash2,
  KeyRound,
  ShieldAlert,
  Loader2,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import PixelAvatar from '../components/PixelAvatar'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function TeamPage() {
  const { activeWorkspace } = useWorkspace()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState(null)
  const [removeModalOpen, setRemoveModalOpen] = useState(false)

  const fetchMembers = async () => {
    if (!activeWorkspace?._id) return
    try {
      const res = await api.get(`/workspaces/${activeWorkspace._id}/members`)
      setMembers(res.data)
    } catch (err) {
      showToast('Failed to load team members', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [activeWorkspace?._id])

  const currentMember = members.find(
    (m) => (m.userId?._id || m.userId) === user?.id
  )
  const isOwner =
    currentMember?.role === 'owner' || activeWorkspace?.ownerId === user?.id

  const handleCopyInvite = () => {
    if (!activeWorkspace?.inviteCode) return
    navigator.clipboard.writeText(activeWorkspace.inviteCode)
    setCopiedCode(true)
    showToast(`Copied ${activeWorkspace.inviteCode} to clipboard`)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const handleRoleChange = async (targetUserId, newRole) => {
    try {
      await api.put(
        `/workspaces/${activeWorkspace._id}/members/${targetUserId}/role`,
        { role: newRole }
      )
      setMembers((prev) =>
        prev.map((m) =>
          (m.userId?._id || m.userId) === targetUserId
            ? { ...m, role: newRole }
            : m
        )
      )
      showToast(`Role updated to ${newRole}`)
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role', 'error')
    }
  }

  const handleConfirmRemove = async () => {
    if (!memberToRemove) return
    try {
      const targetUserId =
        memberToRemove.userId?._id || memberToRemove.userId
      await api.delete(
        `/workspaces/${activeWorkspace._id}/members/${targetUserId}`
      )
      showToast('Member removed from workspace')
      setRemoveModalOpen(false)
      setMemberToRemove(null)
      fetchMembers()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to remove member', 'error')
    }
  }

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select a workspace to view team members and manage roles."
        actionText="View Workspaces"
        onAction={() => (window.location.href = '/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            TEAM & COLLABORATORS
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Active cavern miners and workspace access control
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded bg-surface border border-border flex items-center gap-2 font-mono text-xs">
            <span className="text-textSecondary">Code:</span>
            <span className="text-accent font-bold tracking-widest">
              {activeWorkspace.inviteCode}
            </span>
            <button
              onClick={handleCopyInvite}
              className="text-textSecondary hover:text-accent p-1 transition"
              title="Copy Code"
            >
              {copiedCode ? (
                <Check className="w-3.5 h-3.5 text-accent" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
            <Users className="w-4 h-4 text-accent" />
            <span>MEMBER ROSTER ({members.length})</span>
          </h2>

          {isOwner && (
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-accent/10 border border-accent/30 text-accent">
              Owner Controls Active
            </span>
          )}
        </div>

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div className="divide-y divide-border font-mono text-xs">
            {members.map((m) => {
              const u = m.userId || {}
              const isSelf = u._id === user?.id
              const isTargetOwner = m.role === 'owner'

              return (
                <div
                  key={m._id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surfaceLight/40 px-2 rounded transition"
                >
                  <div className="flex items-center gap-3">
                    <PixelAvatar
                      seed={u.avatarSeed || u.name || 'user'}
                      size={36}
                      online={true}
                    />
                    <div>
                      <div className="font-semibold text-textPrimary flex items-center gap-2">
                        <span>{u.name || 'Unnamed Miner'}</span>
                        {isSelf && (
                          <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-surface border border-border text-textSecondary">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-textSecondary">
                        {u.email}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    {isOwner && !isTargetOwner && !isSelf ? (
                      <select
                        value={m.role}
                        onChange={(e) =>
                          handleRoleChange(u._id, e.target.value)
                        }
                        className="bg-surfaceLight border border-border rounded px-2.5 py-1 text-xs text-textPrimary focus:border-accent focus:outline-none capitalize"
                      >
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                      </select>
                    ) : (
                      <span
                        className={`text-[11px] uppercase px-2.5 py-1 rounded-full border ${
                          m.role === 'owner'
                            ? 'border-accent text-accent bg-accent/10 font-bold'
                            : m.role === 'manager'
                            ? 'border-priorityMedium text-priorityMedium bg-priorityMedium/10'
                            : 'border-priorityLow text-priorityLow bg-priorityLow/10'
                        }`}
                      >
                        {m.role}
                      </span>
                    )}

                    {isOwner && !isTargetOwner && !isSelf && (
                      <button
                        onClick={() => {
                          setMemberToRemove(m)
                          setRemoveModalOpen(true)
                        }}
                        className="p-1.5 rounded hover:bg-priorityHigh/10 text-textSecondary hover:text-priorityHigh transition"
                        title="Remove member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={removeModalOpen}
        onClose={() => setRemoveModalOpen(false)}
        onConfirm={handleConfirmRemove}
        title="Remove Team Member"
        message={`Are you sure you want to remove ${
          memberToRemove?.userId?.name || 'this member'
        } from the workspace? They will lose access to all projects and tasks.`}
      />
    </div>
  )
}
