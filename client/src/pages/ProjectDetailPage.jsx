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
} from 'lucide-react'
import api from '../services/api'
import { useOvergrowth } from '../context/OvergrowthContext'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PixelAvatar from '../components/pixel/PixelAvatar'
import XpProgressBar from '../components/pixel/XpProgressBar'
import { useToast } from '../components/Toast'

export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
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

  useOvergrowth(loading ? null : tasks.length)

  const fetchProjectData = async () => {
    try {
      const [res, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`).catch(() => ({ data: [] })),
      ])
      setProject(res.data)
      setTasks(tasksRes.data || [])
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
      <div className="max-w-5xl mx-auto text-center py-12 font-mono text-xs text-[#8F9E94]">
        Project not found or accessible.
      </div>
    )
  }

  const doneCount = tasks.filter((t) => t.status === 'Done').length
  const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="p-6 rounded-xl bg-[#121614] border border-[#242E28] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] uppercase font-mono px-2.5 py-0.5 rounded-full border ${
                  project.status === 'completed'
                    ? 'border-[#1DB954]/50 text-[#1DB954] bg-[#1DB954]/15'
                    : project.status === 'archived'
                    ? 'border-[#5C6B63]/50 text-[#8E9F95] bg-[#5C6B63]/20'
                    : 'border-[#1DB954]/40 text-[#1DB954] bg-[#1DB954]/10'
                }`}
              >
                {project.status}
              </span>
            </div>
            <h1 className="font-brand font-bold text-3xl text-[#EAEFEA] tracking-wider uppercase">
              {project.name}
            </h1>
            <p className="font-mono text-xs text-[#8F9E94] max-w-2xl leading-relaxed">
              {project.description || 'No description provided.'}
            </p>
            <div className="pt-1">
              <XpProgressBar percentage={progress} inline={true} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/projects/${projectId}/board`}
              className="px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-2"
            >
              <FolderKanban className="w-4 h-4" />
              <span>Open Board</span>
            </Link>
            <button
              onClick={() => setEditModalOpen(true)}
              className="px-3 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/45 text-xs font-mono text-[#EAEFEA] transition flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => setArchiveModalOpen(true)}
              className="px-3 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#9E8242] text-xs font-mono text-[#8F9E94] hover:text-[#D4B86A] transition flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
            </button>
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="px-3 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#A85A4A] text-xs font-mono text-[#8F9E94] hover:text-[#E0917E] transition flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#242E28] font-mono text-xs">
          <div className="flex items-center gap-2.5 text-[#8F9E94]">
            <Calendar className="w-4 h-4 text-[#1DB954]" />
            <div>
              <div className="text-[10px] uppercase text-[#8F9E94]">Start Date</div>
              <div className="text-[#EAEFEA]">
                {project.startDate
                  ? new Date(project.startDate).toLocaleDateString()
                  : 'Not specified'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[#8F9E94]">
            <Calendar className="w-4 h-4 text-[#1DB954]" />
            <div>
              <div className="text-[10px] uppercase text-[#8F9E94]">Target Completion</div>
              <div className="text-[#EAEFEA]">
                {project.endDate
                  ? new Date(project.endDate).toLocaleDateString()
                  : 'Not specified'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[#8F9E94]">
            <Flag className="w-4 h-4 text-[#1DB954]" />
            <div>
              <div className="text-[10px] uppercase text-[#8F9E94]">Quick Views</div>
              <Link
                to="/milestones"
                className="text-[#1DB954] hover:underline flex items-center gap-1"
              >
                <span>Milestones</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl bg-[#121614] border border-[#242E28] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-brand font-bold text-lg text-[#EAEFEA] tracking-wide uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1DB954]" />
              <span>COLLABORATORS</span>
            </h2>
            <p className="font-mono text-xs text-[#8F9E94] mt-0.5">
              Team members participating in this cavern chamber
            </p>
          </div>

          <button
            onClick={() => setMemberModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {workspaceMembers.map((m) => (
            <div
              key={m._id}
              className="p-3 rounded-lg bg-[#161B18] border border-[#242E28] flex items-center gap-3"
            >
              <PixelAvatar
                seed={m.userId?.avatarSeed || m.userId?.name || 'user'}
                role={m.role}
                size={34}
                showOnlineDot={true}
              />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-xs font-semibold text-[#EAEFEA] truncate">
                  {m.userId?.name || 'Member'}
                </div>
                <div className="font-mono text-[11px] text-[#8F9E94] capitalize">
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
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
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
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Select Workspace Member
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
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
              className="px-4 py-2 rounded-lg bg-[#161B18] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold transition"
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
