import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Calendar,
  Circle,
  Edit3,
  Trash2,
  Loader2,
  Check,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import XpProgressBar from '../components/pixel/XpProgressBar'
import { useToast } from '../components/Toast'

export default function MilestonesPage() {
  const { activeWorkspace } = useWorkspace()
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [milestones, setMilestones] = useState([])
  const [loading, setLoading] = useState(true)

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedMilestone, setSelectedMilestone] = useState(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useOvergrowth(loading ? null : milestones.length)

  const fetchProjects = async () => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }
    try {
      const res = await api.get(`/projects/workspace/${activeWorkspace._id}`)
      setProjects(res.data)
      if (res.data.length > 0 && !selectedProjectId) {
        setSelectedProjectId(res.data[0]._id)
      }
    } catch (err) {
      showToast('Failed to load projects', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchMilestones = async () => {
    if (!selectedProjectId) {
      setMilestones([])
      return
    }
    try {
      const res = await api.get(`/milestones/project/${selectedProjectId}`)
      setMilestones(res.data)
    } catch (err) {
      showToast('Failed to load milestones', 'error')
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [activeWorkspace?._id])

  useEffect(() => {
    fetchMilestones()
  }, [selectedProjectId])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim() || !selectedProjectId) return
    setSubmitting(true)
    try {
      await api.post(`/milestones/project/${selectedProjectId}`, {
        title,
        description,
        dueDate: dueDate || undefined,
      })
      showToast('Milestone created')
      setTitle('')
      setDescription('')
      setDueDate('')
      setCreateModalOpen(false)
      fetchMilestones()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create milestone', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleCompleted = async (milestone) => {
    try {
      await api.put(`/milestones/${milestone._id}`, {
        isCompleted: !milestone.isCompleted,
      })
      setMilestones((prev) =>
        prev.map((m) =>
          m._id === milestone._id ? { ...m, isCompleted: !m.isCompleted } : m
        )
      )
      showToast(
        milestone.isCompleted
          ? 'Milestone marked as pending'
          : 'Milestone marked as completed'
      )
    } catch (err) {
      showToast('Failed to update milestone', 'error')
    }
  }

  const handleOpenEdit = (milestone) => {
    setSelectedMilestone(milestone)
    setTitle(milestone.title)
    setDescription(milestone.description || '')
    setDueDate(milestone.dueDate ? milestone.dueDate.split('T')[0] : '')
    setEditModalOpen(true)
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    if (!selectedMilestone) return
    setSubmitting(true)
    try {
      await api.put(`/milestones/${selectedMilestone._id}`, {
        title,
        description,
        dueDate: dueDate || undefined,
      })
      showToast('Milestone updated')
      setEditModalOpen(false)
      fetchMilestones()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update milestone', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedMilestone) return
    try {
      await api.delete(`/milestones/${selectedMilestone._id}`)
      showToast('Milestone deleted')
      setDeleteModalOpen(false)
      fetchMilestones()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete milestone', 'error')
    }
  }

  const completedCount = milestones.filter((m) => m.isCompleted).length
  const totalCount = milestones.length
  const completionPercentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select a workspace to track chamber milestones."
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            MILESTONES & RELEASES
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Track key project release targets along the subterranean timeline
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-[#121614] border border-[#242E28] rounded-lg px-3 py-2 text-xs font-mono text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setTitle('')
              setDescription('')
              setDueDate('')
              setCreateModalOpen(true)
            }}
            disabled={!selectedProjectId}
            className="px-3.5 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Milestone</span>
          </button>
        </div>
      </div>

      {totalCount > 0 && (
        <div className="p-4 rounded-xl bg-[#121614] border border-[#242E28] space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#8F9E94]">Target Completion Progress:</span>
            <span className="text-[#1DB954] font-bold">
              {completedCount} / {totalCount} completed
            </span>
          </div>
          <XpProgressBar percentage={completionPercentage} />
        </div>
      )}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : milestones.length === 0 ? (
        <EmptyState
          title="No Milestones Defined"
          description="Create key target dates for this project to visualize progress along the release timeline."
          actionLabel="Create First Milestone"
          onAction={() => {
            setTitle('')
            setDescription('')
            setDueDate('')
            setCreateModalOpen(true)
          }}
        />
      ) : (
        <div className="relative pl-8 sm:pl-10 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-[2px] before:bg-[#2C5237]">
          {milestones.map((m) => (
            <div key={m._id} className="relative group">
              <button
                onClick={() => handleToggleCompleted(m)}
                className={`absolute -left-8 sm:-left-10 top-4 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-colors ${
                  m.isCompleted
                    ? 'bg-[#1DB954] border-[#1DB954] text-[#0A0D0B]'
                    : 'bg-[#121614] border-[#2C5237] text-[#8F9E94] hover:border-[#1DB954]'
                }`}
                title={m.isCompleted ? 'Mark as pending' : 'Mark as completed'}
              >
                {m.isCompleted ? (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                ) : (
                  <Circle className="w-2.5 h-2.5" />
                )}
              </button>

              <div className="p-5 rounded-xl bg-[#161B18] border border-[#242E28] hover:-translate-y-0.5 hover:border-[#1DB954]/50 transition-all duration-150 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-brand font-bold text-lg tracking-wide uppercase transition ${
                        m.isCompleted
                          ? 'text-[#1DB954]'
                          : 'text-[#EAEFEA]'
                      }`}
                    >
                      {m.title}
                    </h3>
                    <p className="font-mono text-xs text-[#8F9E94] mt-1 leading-relaxed">
                      {m.description || 'No description added.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(m)}
                      className="p-1.5 rounded-lg bg-[#121614] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] hover:border-[#1DB954]/45 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedMilestone(m)
                        setDeleteModalOpen(true)
                      }}
                      className="p-1.5 rounded-lg bg-[#121614] border border-[#242E28] text-[#8F9E94] hover:text-[#E0917E] hover:border-[#A85A4A]/50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <XpProgressBar
                  percentage={m.isCompleted ? 100 : 0}
                  label={m.isCompleted ? '100% COMPLETE' : '0% COMPLETE'}
                  inline={true}
                />

                <div className="pt-3 border-t border-[#242E28] flex items-center justify-between font-mono text-xs text-[#8F9E94]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1DB954]" />
                    <span>
                      {m.dueDate
                        ? new Date(m.dueDate).toLocaleDateString()
                        : 'No due date'}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] uppercase px-2.5 py-0.5 rounded-full border font-semibold ${
                      m.isCompleted
                        ? 'border-[#1DB954]/50 text-[#1DB954] bg-[#1DB954]/15'
                        : 'border-[#242E28] text-[#8F9E94] bg-[#121614]'
                    }`}
                  >
                    {m.isCompleted ? 'Completed' : 'In Progress'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Milestone"
      >
        <form onSubmit={handleCreate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Beta Chamber Launch"
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Milestone goals and deliverables..."
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Target Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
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
              <span>Create Milestone</span>
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Milestone"
      >
        <form onSubmit={handleUpdate} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Target Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
            />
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
              <span>Save Milestone</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Milestone"
        message="Are you sure you want to permanently delete this milestone?"
      />
    </div>
  )
}
