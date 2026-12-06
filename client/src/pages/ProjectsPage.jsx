import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, ArrowRight, Calendar, Loader2 } from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import Modal from '../components/Modal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import XpProgressBar from '../components/pixel/XpProgressBar'
import { useToast } from '../components/Toast'

export default function ProjectsPage() {
  const { activeWorkspace } = useWorkspace()
  const navigate = useNavigate()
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

  useOvergrowth(loading ? null : projects.length)

  const fetchProjects = async () => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }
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
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            PROJECTS
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Active chambers in{' '}
            <span className="text-[#1DB954]">{activeWorkspace.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-[#121614] border border-[#242E28] rounded-lg p-1 text-xs font-mono">
            {['all', 'active', 'completed', 'archived'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-2.5 py-1 rounded-md capitalize transition ${
                  filter === status
                    ? 'bg-[#1DB954] text-[#0A0D0B] font-bold'
                    : 'text-[#8F9E94] hover:text-[#EAEFEA]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No Projects in this Chamber"
          description="Create your first project or adjust the status filter to see other projects."
          actionLabel="Create Project"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((p) => (
            <div
              key={p._id}
              className="p-5 rounded-xl bg-[#161B18] border border-[#242E28] hover:-translate-y-0.5 hover:border-[#1DB954]/50 transition-all duration-150 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full border ${
                      p.status === 'completed'
                        ? 'border-[#1DB954]/50 text-[#1DB954] bg-[#1DB954]/15'
                        : p.status === 'archived'
                        ? 'border-[#5C6B63]/50 text-[#8E9F95] bg-[#5C6B63]/20'
                        : 'border-[#1DB954]/40 text-[#1DB954] bg-[#1DB954]/10'
                    }`}
                  >
                    {p.status}
                  </span>
                  <div className="text-[11px] font-mono text-[#8F9E94]">
                    {p.doneTasks || 0} / {p.totalTasks || 0} tasks
                  </div>
                </div>

                <Link
                  to={`/projects/${p._id}/board`}
                  className="block font-brand font-bold text-xl text-[#EAEFEA] group-hover:text-[#1DB954] transition tracking-wide uppercase mb-2"
                >
                  {p.name}
                </Link>

                <p className="font-mono text-xs text-[#8F9E94] line-clamp-2 mb-4 leading-relaxed">
                  {p.description || 'No description provided.'}
                </p>

                <div className="mb-4">
                  <XpProgressBar percentage={p.progress || 0} />
                </div>
              </div>

              <div className="pt-4 border-t border-[#242E28] flex items-center justify-between text-xs font-mono">
                <div className="text-[11px] text-[#8F9E94] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#1DB954]" />
                  <span>
                    {p.endDate
                      ? new Date(p.endDate).toLocaleDateString()
                      : 'No deadline'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/projects/${p._id}`}
                    className="px-2.5 py-1 rounded-lg bg-[#121614] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] hover:border-[#1DB954]/45 transition text-[11px]"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/projects/${p._id}/board`}
                    className="px-2.5 py-1 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold transition text-[11px] flex items-center gap-1"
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
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. OVERGROWTH UI"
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
              placeholder="Brief description of the project goals..."
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] placeholder-[#8F9E94]/40 focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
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
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
