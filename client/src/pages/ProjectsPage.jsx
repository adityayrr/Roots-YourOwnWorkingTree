import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderKanban,
  Plus,
  ArrowRight,
  Calendar,
  Layers,
  Loader2,
  Clock,
  Filter,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import Modal from '../components/Modal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import XPBar from '../components/XPBar'
import { useToast } from '../components/Toast'

export default function ProjectsPage() {
  const { activeWorkspace } = useWorkspace()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { showToast } = useToast()

  const fetchProjects = async () => {
    if (!activeWorkspace?._id) return
    try {
      const res = await api.get(`/projects/workspace/${activeWorkspace._id}`)
      setProjects(res.data)
    } catch (err) {
      showToast('Failed to load projects', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [activeWorkspace?._id])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    try {
      await api.post(`/projects/workspace/${activeWorkspace._id}`, {
        name,
        description,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      })
      showToast('Project created successfully')
      setName('')
      setDescription('')
      setStartDate('')
      setEndDate('')
      setCreateModalOpen(false)
      fetchProjects()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create project', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredProjects = projects.filter((p) => {
    if (filter === 'all') return true
    return p.status === filter
  })

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select or create a workspace first to manage projects."
        actionText="View Workspaces"
        onAction={() => (window.location.href = '/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            PROJECTS
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Active chambers in{' '}
            <span className="text-accent">{activeWorkspace.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-surface border border-border rounded p-1 text-xs font-mono">
            {['all', 'active', 'completed', 'archived'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-2.5 py-1 rounded capitalize transition ${
                  filter === status
                    ? 'bg-accent text-canvas font-bold'
                    : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-3.5 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs transition flex items-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LoadingSkeleton count={3} />
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No Projects in this Chamber"
          description="Create your first project or adjust the status filter to see other projects."
          actionText="Create Project"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((p) => (
            <div
              key={p._id}
              className="p-5 rounded-lg bg-surface border border-border hover:border-accent/40 transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                      p.status === 'completed'
                        ? 'border-accent text-accent bg-accent/10'
                        : p.status === 'archived'
                        ? 'border-priorityLow text-priorityLow bg-priorityLow/10'
                        : 'border-accent/40 text-accent bg-accent/5'
                    }`}
                  >
                    {p.status}
                  </span>
                  <div className="text-[11px] font-mono text-textSecondary">
                    {p.doneTasks || 0} / {p.totalTasks || 0} tasks
                  </div>
                </div>

                <Link
                  to={`/projects/${p._id}/board`}
                  className="block font-brand text-xl text-textPrimary group-hover:text-accent transition font-bold mb-2"
                >
                  {p.name}
                </Link>

                <p className="font-mono text-xs text-textSecondary line-clamp-2 mb-4 leading-relaxed">
                  {p.description || 'No description provided.'}
                </p>

                <div className="mb-4">
                  <XPBar percentage={p.progress || 0} />
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-mono">
                <div className="text-[11px] text-textSecondary flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {p.endDate
                      ? new Date(p.endDate).toLocaleDateString()
                      : 'No deadline'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/projects/${p._id}`}
                    className="px-2.5 py-1 rounded bg-surfaceLight border border-border text-textSecondary hover:text-textPrimary hover:border-accent transition text-[11px]"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/projects/${p._id}/board`}
                    className="px-2.5 py-1 rounded bg-accent hover:bg-accentHover text-canvas font-bold transition text-[11px] flex items-center gap-1"
                  >
                    <span>Board</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Project"
      >
        <form onSubmit={handleCreate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. OVERGROWTH UI"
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
              placeholder="Brief description of the project goals..."
              rows={3}
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              />
            </div>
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
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
