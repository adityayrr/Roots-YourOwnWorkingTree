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
  FolderOpen,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import Modal from '../components/Modal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import { useToast } from '../components/Toast'

export default function WorkspacesPage() {
  const { activeWorkspace, setActiveWorkspace, workspaces, fetchWorkspaces } =
    useWorkspace()
  const [loading, setLoading] = useState(true)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [joinModalOpen, setJoinModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [copiedCode, setCopiedCode] = useState(null)
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetchWorkspaces().finally(() => setLoading(false))
  }, [])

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

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!inviteCode.trim()) return
    setSubmitting(true)
    try {
      const res = await api.post('/workspaces/join', {
        inviteCode: inviteCode.trim().toUpperCase(),
      })
      showToast('Joined workspace successfully')
      setInviteCode('')
      setJoinModalOpen(false)
      await fetchWorkspaces()
      setActiveWorkspace(res.data.workspace)
      navigate('/dashboard')
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid invite code', 'error')
    } finally {
      setSubmitting(false)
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            WORKSPACES
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Select a cavern chamber or establish a new underground workspace
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setJoinModalOpen(true)}
            className="px-3.5 py-2 rounded bg-surface border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition flex items-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-accent" />
            <span>Join With Code</span>
          </button>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-3.5 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs transition flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Workspace</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LoadingSkeleton count={3} />
        </div>
      ) : workspaces.length === 0 ? (
        <EmptyState
          title="No Workspaces Found"
          description="Create your first underground workspace or enter a 6-character moss code to join your team."
          actionText="Create Workspace"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaces.map((ws) => {
            const isCurrent = activeWorkspace?._id === ws._id
            return (
              <div
                key={ws._id}
                onClick={() => handleSelect(ws)}
                className={`group relative p-5 rounded-lg bg-surface border transition-all cursor-pointer flex flex-col justify-between ${
                  isCurrent
                    ? 'border-accent bg-accent/5'
                    : 'border-border hover:border-accent/40 hover:bg-surfaceLight'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded bg-surfaceLight border border-border flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                      <Layers className="w-4 h-4" />
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-accent text-canvas font-bold">
                        Active
                      </span>
                    )}
                  </div>

                  <h3 className="font-brand text-lg text-textPrimary group-hover:text-accent transition mb-1">
                    {ws.name}
                  </h3>
                  <p className="font-mono text-xs text-textSecondary line-clamp-2 mb-4 leading-relaxed">
                    {ws.description || 'No description provided.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-textSecondary text-[11px]">Invite:</span>
                    <button
                      onClick={(e) => handleCopyCode(ws.inviteCode, e)}
                      className="px-2 py-0.5 rounded bg-surfaceLight border border-border text-accent hover:border-accent flex items-center gap-1.5 transition text-[11px]"
                      title="Copy Invite Code"
                    >
                      <span>{ws.inviteCode}</span>
                      {copiedCode === ws.inviteCode ? (
                        <Check className="w-3 h-3 text-accent" />
                      ) : (
                        <Copy className="w-3 h-3 text-textSecondary" />
                      )}
                    </button>
                  </div>

                  <span className="text-textSecondary group-hover:text-accent transition flex items-center gap-1 text-[11px]">
                    Enter <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Workspace"
      >
        <form onSubmit={handleCreate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Workspace Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cavern Studio"
              required
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the projects inside..."
              rows={3}
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 rounded border border-border text-textSecondary hover:text-textPrimary transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-bold transition flex items-center gap-2"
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
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              6-Character Invite Code
            </label>
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="e.g. MOSS-492"
              required
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary font-mono uppercase tracking-widest placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
            />
            <p className="text-[11px] text-textSecondary mt-1">
              Ask your workspace owner for their 6-character code.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setJoinModalOpen(false)}
              className="px-4 py-2 rounded border border-border text-textSecondary hover:text-textPrimary transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-bold transition flex items-center gap-2"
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
