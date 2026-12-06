import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Copy, Check, Trash2 } from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useAuth } from '../context/AuthContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import PixelAvatar from '../components/pixel/PixelAvatar'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function TeamPage() {
  const { activeWorkspace } = useWorkspace()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const currentUserId = user?._id || user?.id

  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState(null)
  const [removeModalOpen, setRemoveModalOpen] = useState(false)

  useOvergrowth(loading ? null : members.length)

  const fetchMembers = async () => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }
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
    (m) => (m.userId?._id || m.userId) === currentUserId
  )
  const isOwner =
    currentMember?.role === 'owner' || activeWorkspace?.ownerId === currentUserId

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
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            TEAM & COLLABORATORS
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Active cavern miners and workspace access control
          </p>
        </div>

        <div className="px-3 py-2 rounded-lg bg-[#161B18] border border-[#242E28] flex items-center gap-3 font-mono text-xs self-start sm:self-auto">
          <span className="text-[#8F9E94]">INVITE CODE:</span>
          <span className="text-[#1DB954] font-bold tracking-widest">
            {activeWorkspace.inviteCode}
          </span>
          <button
            onClick={handleCopyInvite}
            className="px-2 py-1 rounded bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold text-[11px] flex items-center gap-1 transition"
            title="Copy Code"
          >
            {copiedCode ? (
              <>
                <Check className="w-3 h-3" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="p-5 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#242E28]">
          <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1DB954]" />
            <span>MEMBER ROSTER ({members.length})</span>
          </h2>

          {isOwner && (
            <span className="text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-[#1DB954]/15 border border-[#1DB954]/45 text-[#1DB954] font-semibold">
              Owner Controls Active
            </span>
          )}
        </div>

        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div className="space-y-2.5 font-mono text-xs">
            {members.map((m) => {
              const u = m.userId || {}
              const isSelf = u._id === currentUserId
              const isTargetOwner = m.role === 'owner'

              return (
                <div
                  key={m._id}
                  className="p-3.5 rounded-xl bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <PixelAvatar
                      seed={u.avatarSeed || u.name || 'user'}
                      role={m.role}
                      size={40}
                      showOnlineDot={true}
                    />
                    <div>
                      <div className="font-semibold text-[#EAEFEA] flex items-center gap-2">
                        <span>{u.name || 'Unnamed Miner'}</span>
                        {isSelf && (
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-[#121614] border border-[#242E28] text-[#8F9E94]">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#8F9E94] mt-0.5">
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
                        className="bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-xs text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none capitalize"
                      >
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                      </select>
                    ) : (
                      <span
                        className={`text-[11px] uppercase px-2.5 py-1 rounded-full border font-semibold ${
                          m.role === 'owner'
                            ? 'border-[#1DB954]/50 text-[#1DB954] bg-[#1DB954]/15'
                            : m.role === 'manager'
                            ? 'border-[#9E8242]/50 text-[#D4B86A] bg-[#9E8242]/20'
                            : 'border-[#5C6B63]/50 text-[#8E9F95] bg-[#5C6B63]/20'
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
                        className="p-2 rounded-lg bg-[#121614] border border-[#242E28] hover:border-[#A85A4A] text-[#8F9E94] hover:text-[#E0917E] transition"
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
