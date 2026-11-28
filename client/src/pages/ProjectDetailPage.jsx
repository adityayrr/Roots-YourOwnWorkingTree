import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  FolderKanban,
  Calendar,
  Users,
  Edit3,
  Archive,
  Trash2,
  ArrowRight,
  Plus,
  Loader2,
  Flag,
  UserMinus,
} from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PixelAvatar from '../components/PixelAvatar'
import XPBar from '../components/XPBar'
import { useToast } from '../components/Toast'

export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [project, setProject] = useState(null)
  const [members, setMembers] = useState([])
  const [workspaceMembers, setWorkspaceMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [memberModalOpen, setMemberModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [archiveModalOpen, setArchiveModalOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState('')

  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editStartDate, setEditStartDate] = useState('')
  const [editEndDate, setEditEndDate] = useState('')
  const [editStatus, setEditStatus] = useState('active')
  const [submitting, setSubmitting] = useState(false)

  const fetchProjectData = async () => {
    try {
      const res = await api.get(`/projects/${projectId}`)
      setProject(res.data)
      setEditName(res.data.name || '')
      setEditDescription(res.data.description || '')
      setEditStartDate(res.data.startDate ? res.data.startDate.split('T')[0] : '')
      setEditEndDate(res.data.endDate ? res.data.endDate.split('T')[0] : '')
      setEditStatus(res.data.status || 'active')

      if (res.data.workspaceId) {
        const memRes = await api.get(`/workspaces/${res.data.workspaceId}/members`)
        setWorkspaceMembers(memRes.data)
      }
    } catch (err) {
      showToast('Failed to load project details', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjectData()
  }, [projectId])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.put(`/projects/${projectId}`, {
        name: editName,
        description: editDescription,
        startDate: editStartDate || undefined,
        endDate: editEndDate || undefined,
        status: editStatus,
      })
      showToast('Project updated successfully')
      setEditModalOpen(false)
      fetchProjectData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update project', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleArchive = async () => {
    try {
      await api.patch(`/projects/${projectId}/archive`)
      showToast('Project archived')
      setArchiveModalOpen(false)
      fetchProjectData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to archive project', 'error')
    }
  }

  const handleDelete = async () => {
    try {
      await api.delete(`/projects/${projectId}`)
      showToast('Project deleted')
      navigate('/projects')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete project', 'error')
    }
  }

  const handleAddMember = async (e) => {
    e.preventDefault()
    if (!selectedUserId) return
    try {
      await api.post(`/projects/${projectId}/members`, { userId: selectedUserId })
      showToast('Member added to project')
      setMemberModalOpen(false)
      setSelectedUserId('')
      fetchProjectData()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add member', 'error')
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <LoadingSkeleton count={3} />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="max-w-5xl mx-auto text-center py-12 font-mono text-xs text-textSecondary">
        Project not found or accessible.
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="p-6 rounded-xl bg-surface border border-border space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                  project.status === 'completed'
                    ? 'border-accent text-accent bg-accent/10'
                    : project.status === 'archived'
                    ? 'border-priorityLow text-priorityLow bg-priorityLow/10'
                    : 'border-accent/40 text-accent bg-accent/5'
                }`}
              >
                {project.status}
              </span>
            </div>
            <h1 className="font-brand text-3xl font-bold text-textPrimary tracking-wide">
              {project.name}
            </h1>
            <p className="font-mono text-xs text-textSecondary mt-2 max-w-2xl leading-relaxed">
              {project.description || 'No description provided.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/projects/${projectId}/board`}
              className="px-4 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs transition flex items-center gap-2 shadow-sm"
            >
              <FolderKanban className="w-4 h-4" />
              <span>Open Board</span>
            </Link>
            <button
              onClick={() => setEditModalOpen(true)}
              className="px-3 py-2 rounded bg-surfaceLight border border-border hover:border-accent text-xs font-mono text-textPrimary transition flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => setArchiveModalOpen(true)}
              className="px-3 py-2 rounded bg-surfaceLight border border-border hover:border-priorityMedium text-xs font-mono text-textSecondary hover:text-priorityMedium transition flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="px-3 py-2 rounded bg-surfaceLight border border-border hover:border-priorityHigh text-xs font-mono text-textSecondary hover:text-priorityHigh transition flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border font-mono text-xs">
          <div className="flex items-center gap-2.5 text-textSecondary">
            <Calendar className="w-4 h-4 text-accent" />
            <div>
              <div className="text-[10px] uppercase text-textSecondary">Start Date</div>
              <div className="text-textPrimary">
                {project.startDate
                  ? new Date(project.startDate).toLocaleDateString()
                  : 'Not specified'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-textSecondary">
            <Calendar className="w-4 h-4 text-accent" />
            <div>
              <div className="text-[10px] uppercase text-textSecondary">Target Completion</div>
              <div className="text-textPrimary">
                {project.endDate
                  ? new Date(project.endDate).toLocaleDateString()
                  : 'Not specified'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-textSecondary">
            <Flag className="w-4 h-4 text-accent" />
            <div>
              <div className="text-[10px] uppercase text-textSecondary">Quick Views</div>
              <Link
                to="/milestones"
                className="text-accent hover:underline flex items-center gap-1"
              >
                <span>Milestones</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-brand text-lg text-textPrimary tracking-wide flex items-center gap-2">
              <Users className="w-4 h-4 text-accent" />
              <span>COLLABORATORS</span>
            </h2>
            <p className="font-mono text-xs text-textSecondary mt-0.5">
              Team members participating in this cavern chamber
            </p>
          </div>

          <button
            onClick={() => setMemberModalOpen(true)}
            className="px-3 py-1.5 rounded bg-surfaceLight border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {workspaceMembers.map((m) => (
            <div
              key={m._id}
              className="p-3 rounded-lg bg-surfaceLight border border-border flex items-center gap-3"
            >
              <PixelAvatar seed={m.userId?.avatarSeed || 'user'} size={32} />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-xs font-semibold text-textPrimary truncate">
                  {m.userId?.name || 'Member'}
                </div>
                <div className="font-mono text-[11px] text-textSecondary capitalize">
                  {m.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Project"
      >
        <form onSubmit={handleUpdate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
            >
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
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
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title="Add Member to Project"
      >
        <form onSubmit={handleAddMember} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Select Workspace Member
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
            >
              <option value="">-- Choose Member --</option>
              {workspaceMembers.map((m) => (
                <option key={m.userId?._id} value={m.userId?._id}>
                  {m.userId?.name} ({m.userId?.email})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="px-4 py-2 rounded border border-border text-textSecondary hover:text-textPrimary transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-bold transition"
            >
              Add Member
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={archiveModalOpen}
        onClose={() => setArchiveModalOpen(false)}
        onConfirm={handleArchive}
        title="Archive Project"
        message="Are you sure you want to archive this project? It will be hidden from the active project list."
      />

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        message="Are you sure you want to permanently delete this project and all its tasks? This action cannot be undone."
      />
    </div>
  )
}
