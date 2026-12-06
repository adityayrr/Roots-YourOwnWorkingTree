import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Layers,
  Plus,
  ArrowRight,
  Copy,
  Check,
  KeyRound,
  Loader2,
  Users,
  FolderKanban,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import Modal from '../components/Modal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

function MossTopStrip() {
  const blocks = [
    [0, 0, 8, 2, '#142419'],
    [8, 0, 12, 2, '#1E3826'],
    [20, 0, 6, 2, '#2C5237'],
    [26, 0, 14, 2, '#142419'],
    [40, 0, 10, 2, '#1E3826'],
    [50, 0, 8, 2, '#2C5237'],
    [58, 0, 12, 2, '#142419'],
    [70, 0, 10, 2, '#1E3826'],
    [80, 0, 8, 2, '#2C5237'],
    [88, 0, 12, 2, '#142419'],
    [12, 1, 2, 1, '#3D6E4B'],
    [44, 1, 2, 1, '#1DB954'],
    [82, 1, 2, 1, '#3D6E4B'],
  ]

  return (
    <svg
      viewBox="0 0 100 2"
      className="w-full h-1.5 block"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <rect width="100" height="2" fill="#142419" />
      {blocks.map(([x, y, w, h, fill], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </svg>
  )
}

function PixelMossCorner({ side = 'left' }) {
  const pixels =
    side === 'left'
      ? [
          [0, 0, 10, 2, '#1E3826'],
          [0, 2, 6, 2, '#2C5237'],
          [0, 4, 2, 6, '#142419'],
          [2, 4, 2, 4, '#2C5237'],
          [6, 2, 2, 2, '#3D6E4B'],
          [2, 8, 1, 2, '#1DB954'],
          [8, 0, 4, 1, '#3D6E4B'],
        ]
      : [
          [6, 0, 10, 2, '#1E3826'],
          [10, 2, 6, 2, '#2C5237'],
          [14, 4, 2, 6, '#142419'],
          [12, 4, 2, 4, '#2C5237'],
          [8, 2, 2, 2, '#3D6E4B'],
          [13, 8, 1, 2, '#1DB954'],
          [4, 0, 4, 1, '#3D6E4B'],
        ]

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pointer-events-none absolute top-1.5 ${
        side === 'left' ? 'left-0' : 'right-0'
      }`}
      aria-hidden="true"
    >
      {pixels.map(([x, y, w, h, fill], idx) => (
        <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </svg>
  )
}

function PixelKeySproutIcon() {
  const pixels = [
    [7, 1, 2, 1, '#1DB954'],
    [5, 2, 2, 2, '#3D6E4B'],
    [9, 2, 2, 2, '#2C5237'],
    [7, 4, 2, 3, '#2C5237'],
    [3, 7, 4, 4, '#1DB954'],
    [4, 8, 2, 2, '#0A0D0B'],
    [7, 8, 6, 2, '#8F9E94'],
    [10, 10, 1, 2, '#8F9E94'],
    [12, 10, 1, 2, '#8F9E94'],
  ]

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="shrink-0"
      aria-hidden="true"
    >
      {pixels.map(([x, y, w, h, fill], idx) => (
        <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </svg>
  )
}

export default function WorkspacesPage() {
  const { user } = useAuth()
  const { activeWorkspace, setActiveWorkspace, workspaces, fetchWorkspaces } =
    useWorkspace()
  const [loading, setLoading] = useState(true)
  const [workspaceMeta, setWorkspaceMeta] = useState({})
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [joinModalOpen, setJoinModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [quickInviteCode, setQuickInviteCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [joiningQuick, setJoiningQuick] = useState(false)
  const [copiedCode, setCopiedCode] = useState(null)
  const { showToast } = useToast()
  const navigate = useNavigate()

  const currentUserId = user?._id || user?.id
  const overgrowth = useOvergrowth(workspaces.length)
  const currentLevel = overgrowth?.level || 'lush'

  useEffect(() => {
    fetchWorkspaces().finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!workspaces || workspaces.length === 0) return
    let mounted = true

    const loadSummaries = async () => {
      const entries = await Promise.all(
        workspaces.map(async (ws) => {
          try {
            const [memRes, projRes] = await Promise.all([
              api.get(`/workspaces/${ws._id}/members`).catch(() => ({ data: [] })),
              api.get(`/projects/workspace/${ws._id}`).catch(() => ({ data: [] })),
            ])
            const members = memRes.data || []
            const projects = projRes.data || []
            const me = members.find(
              (m) => (m.userId?._id || m.userId) === currentUserId
            )
            return [
              ws._id,
              {
                memberCount: members.length,
                projectCount: projects.length,
                role:
                  me?.role ||
                  (ws.ownerId === currentUserId ? 'owner' : 'member'),
              },
            ]
          } catch {
            return [ws._id, { memberCount: 0, projectCount: 0, role: 'member' }]
          }
        })
      )

      if (mounted) {
        const next = {}
        entries.forEach(([id, info]) => {
          next[id] = info
        })
        setWorkspaceMeta(next)
      }
    }

    loadSummaries()
    return () => {
      mounted = false
    }
  }, [workspaces, currentUserId])

  const handleSelect = (workspace) => {
    setActiveWorkspace(workspace)
    navigate('/dashboard')
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      const res = await api.post('/workspaces', { name, description })
      showToast('Workspace created successfully')
      setName('')
      setDescription('')
      setCreateModalOpen(false)
      await fetchWorkspaces()
      setActiveWorkspace(res.data)
      navigate('/dashboard')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create workspace', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const joinByInviteCode = async (rawCode) => {
    const cleaned = rawCode.trim().toUpperCase()
    if (!cleaned) return false
    const res = await api.post('/workspaces/join', { inviteCode: cleaned })
    showToast('Joined workspace successfully')
    await fetchWorkspaces()
    setActiveWorkspace(res.data.workspace || res.data)
    navigate('/dashboard')
    return true
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!inviteCode.trim()) return
    setSubmitting(true)
    try {
      await joinByInviteCode(inviteCode)
      setInviteCode('')
      setJoinModalOpen(false)
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid invite code', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickJoin = async (e) => {
    e.preventDefault()
    if (!quickInviteCode.trim()) return
    setJoiningQuick(true)
    try {
      await joinByInviteCode(quickInviteCode)
      setQuickInviteCode('')
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid invite code', 'error')
    } finally {
      setJoiningQuick(false)
    }
  }

  const handleCopyCode = (code, e) => {
    e.stopPropagation()
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    showToast(`Copied code ${code} to clipboard`)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            WORKSPACES
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Select a cavern chamber or establish a new underground workspace
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setJoinModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-[#1DB954]" />
            <span>Join With Code</span>
          </button>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : workspaces.length === 0 ? (
        <EmptyState
          title="No Workspaces Found"
          description="Create your first underground workspace or enter a 6-character moss code to join your team."
          actionLabel="Create Workspace"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {workspaces.map((ws) => {
            const isCurrent = activeWorkspace?._id === ws._id
            const meta = workspaceMeta[ws._id]
            return (
              <div
                key={ws._id}
                onClick={() => handleSelect(ws)}
                className={`group relative rounded-xl bg-[#161B18] border overflow-hidden transition-all duration-150 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'border-[#1DB954]/60'
                    : 'border-[#242E28] hover:border-[#1DB954]/45'
                }`}
              >
                <MossTopStrip />
                {isCurrent && (
                  <>
                    <PixelMossCorner side="left" />
                    <PixelMossCorner side="right" />
                  </>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-9 h-9 rounded-lg bg-[#121614] border border-[#242E28] flex items-center justify-center text-[#1DB954]">
                        <Layers className="w-4 h-4" />
                      </div>
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full bg-[#1DB954]/15 border border-[#1DB954]/45 text-[#1DB954] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-dot-pulse" />
                          Active
                        </span>
                      )}
                    </div>

                    <h3 className="font-brand font-bold text-xl tracking-wide text-[#EAEFEA] group-hover:text-[#1DB954] transition mb-1.5">
                      {ws.name}
                    </h3>
                    <p className="font-mono text-xs text-[#8F9E94] line-clamp-2 mb-4 leading-relaxed">
                      {ws.description || 'No description provided.'}
                    </p>

                    {meta && (
                      <div className="flex flex-wrap items-center gap-1.5 mb-4 font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#121614] border border-[#242E28] text-[#8F9E94]">
                          <Users className="w-3 h-3 text-[#1DB954]" />
                          {meta.memberCount} member{meta.memberCount !== 1 ? 's' : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#121614] border border-[#242E28] text-[#8F9E94]">
                          <FolderKanban className="w-3 h-3 text-[#1DB954]" />
                          {meta.projectCount} project{meta.projectCount !== 1 ? 's' : ''}
                        </span>
                        <span
                          className={`uppercase px-2 py-0.5 rounded-full border font-semibold ${
                            meta.role === 'owner'
                              ? 'border-[#1DB954]/45 text-[#1DB954] bg-[#1DB954]/10'
                              : meta.role === 'manager'
                              ? 'border-[#9E8242]/45 text-[#D4B86A] bg-[#9E8242]/15'
                              : 'border-[#5C6B63]/45 text-[#8E9F95] bg-[#5C6B63]/15'
                          }`}
                        >
                          {meta.role}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="p-2.5 rounded-lg bg-[#0C100E] border border-[#242E28] flex items-center justify-between gap-2 font-mono text-xs"
                    >
                      <div className="min-w-0">
                        <div className="text-[9px] uppercase tracking-widest text-[#8F9E94]">
                          Invite Code
                        </div>
                        <div className="text-xs font-bold tracking-widest text-[#EAEFEA]">
                          {ws.inviteCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleCopyCode(ws.inviteCode, e)}
                        className="px-2.5 py-1.5 rounded bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold text-[11px] flex items-center gap-1 transition shrink-0"
                      >
                        {copiedCode === ws.inviteCode ? (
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

                    <div className="pt-2 border-t border-[#242E28] flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#8F9E94]">Enter chamber</span>
                      <span className="text-[#1DB954] font-semibold flex items-center gap-1">
                        Open <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="min-h-[260px] rounded-xl border-2 border-dashed border-[#242E28] hover:border-[#1DB954]/55 bg-[#121614]/60 hover:bg-[#161B18] p-6 flex flex-col items-center justify-center text-center transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-[#161B18] border border-[#242E28] group-hover:border-[#1DB954]/45 flex items-center justify-center text-[#1DB954] mb-3 transition">
              <Plus className="w-5 h-5" />
            </div>
            <span className="font-brand font-bold text-lg tracking-wider uppercase text-[#EAEFEA] group-hover:text-[#1DB954] transition">
              + Create Workspace
            </span>
            <span className="font-mono text-[11px] text-[#8F9E94] mt-1 max-w-[200px]">
              Spin up a new subterranean workspace for your team
            </span>
          </button>
        </div>
      )}

      <div className="bg-[#111513]/90 border border-[#222B25] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <form
          onSubmit={handleQuickJoin}
          className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]"
        >
          <div className="flex items-center gap-2">
            <PixelKeySproutIcon />
            <span className="font-brand font-bold tracking-wide text-sm text-[#EAEFEA] uppercase">
              HAVE AN INVITE CODE?
            </span>
          </div>
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <input
              type="text"
              value={quickInviteCode}
              onChange={(e) => setQuickInviteCode(e.target.value.toUpperCase())}
              placeholder="MOSS-492"
              className="w-full bg-[#0C100E] border border-[#26322B] focus:border-[#1DB954] focus:outline-none rounded-lg px-3 py-1.5 text-xs font-mono uppercase tracking-widest text-[#EAEFEA] placeholder-[#8F9E94]/40 transition"
            />
            <button
              type="submit"
              disabled={joiningQuick || !quickInviteCode.trim()}
              className="px-3.5 py-1.5 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-1.5 shrink-0"
            >
              {joiningQuick && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Join</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="px-2.5 py-1 rounded-full bg-[#161B18] border border-[#242E28] text-[#8F9E94]">
            {workspaces.length} Workspace{workspaces.length !== 1 ? 's' : ''}
          </span>
          {activeWorkspace && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#161B18] border border-[#242E28] text-[#EAEFEA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-dot-pulse" />
              <span className="truncate max-w-[140px]">{activeWorkspace.name}</span>
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-[#1DB954]/10 border border-[#1DB954]/35 text-[#1DB954] uppercase tracking-wider font-semibold">
            OVERGROWTH: {currentLevel.toUpperCase()}
          </span>
        </div>
      </div>

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Workspace"
      >
        <form onSubmit={handleCreate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Workspace Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cavern Studio"
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the projects inside..."
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#161B18] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold transition flex items-center gap-2"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Establish Workspace</span>
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        title="Join Workspace"
      >
        <form onSubmit={handleJoin} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              6-Character Invite Code
            </label>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="e.g. MOSS-492"
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] font-mono uppercase tracking-widest placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition"
            />
            <p className="text-[11px] text-[#8F9E94] mt-1.5">
              Ask your workspace owner for their invite code.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setJoinModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-[#161B18] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold transition flex items-center gap-2"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Join Workspace</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
