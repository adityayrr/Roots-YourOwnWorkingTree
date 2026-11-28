import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  FolderKanban,
  List,
  Plus,
  Filter,
  CheckSquare,
  Clock,
  MessageSquare,
  Paperclip,
  Trash2,
  X,
  ExternalLink,
  ChevronRight,
  Loader2,
  User,
  Sparkles,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import PixelAvatar from '../components/PixelAvatar'
import { useToast } from '../components/Toast'

export default function KanbanPage() {
  const { projectId } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [projectMembers, setProjectMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('kanban')

  const [filterAssignee, setFilterAssignee] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [myFocus, setMyFocus] = useState(false)

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createColumnStatus, setCreateColumnStatus] = useState('To Do')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [taskStatus, setTaskStatus] = useState('To Do')
  const [dueDate, setDueDate] = useState('')
  const [selectedAssignees, setSelectedAssignees] = useState([])
  const [labels, setLabels] = useState([])
  const [labelInput, setLabelInput] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)
  const [deleteTaskModalOpen, setDeleteTaskModalOpen] = useState(false)

  const [attachmentLabel, setAttachmentLabel] = useState('')
  const [attachmentUrl, setAttachmentUrl] = useState('')

  const [draggedTaskId, setDraggedTaskId] = useState(null)

  const columns = ['To Do', 'In Progress', 'Review', 'Done']

  const fetchProjectAndTasks = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
      ])
      setProject(projRes.data)
      setTasks(tasksRes.data)

      if (projRes.data.workspaceId) {
        const memRes = await api.get(
          `/workspaces/${projRes.data.workspaceId}/members`
        )
        setProjectMembers(memRes.data)
      }
    } catch (err) {
      showToast('Failed to load tasks', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjectAndTasks()
  }, [projectId])

  const openCreateModal = (colStatus = 'To Do') => {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setTaskStatus(colStatus)
    setDueDate('')
    setSelectedAssignees(user?.id ? [user.id] : [])
    setLabels([])
    setCreateModalOpen(true)
  }

  const handleAddLabel = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (labelInput.trim() && !labels.includes(labelInput.trim())) {
        setLabels([...labels, labelInput.trim()])
        setLabelInput('')
      }
    }
  }

  const handleRemoveLabel = (tag) => {
    setLabels(labels.filter((l) => l !== tag))
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    try {
      await api.post(`/tasks/project/${projectId}`, {
        title,
        description,
        priority,
        status: taskStatus,
        dueDate: dueDate || undefined,
        assigneeIds: selectedAssignees,
        labels,
      })
      showToast('Task created successfully')
      setCreateModalOpen(false)
      fetchProjectAndTasks()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create task', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleOpenDetail = async (task) => {
    setSelectedTask(task)
    setDetailModalOpen(true)
    setLoadingComments(true)
    try {
      const res = await api.get(`/comments/task/${task._id}`)
      setComments(res.data)
    } catch (err) {
      setComments([])
    } finally {
      setLoadingComments(false)
    }
  }

  const handleUpdateTaskDetail = async (e) => {
    e.preventDefault()
    if (!selectedTask) return
    try {
      const res = await api.put(`/tasks/${selectedTask._id}`, {
        title: selectedTask.title,
        description: selectedTask.description,
        priority: selectedTask.priority,
        status: selectedTask.status,
        dueDate: selectedTask.dueDate || undefined,
        assigneeIds: selectedTask.assigneeIds.map((a) => a._id || a),
        labels: selectedTask.labels || [],
        attachments: selectedTask.attachments || [],
      })
      showToast('Task updated')
      setDetailModalOpen(false)
      fetchProjectAndTasks()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update task', 'error')
    }
  }

  const handleQuickStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus })
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
      )
      if (selectedTask?._id === taskId) {
        setSelectedTask((prev) => ({ ...prev, status: newStatus }))
      }
      showToast(`Status updated to ${newStatus}`)
    } catch (err) {
      showToast('Failed to update status', 'error')
    }
  }

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId)
    setDraggedTaskId(taskId)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId
    if (!taskId) return
    setDraggedTaskId(null)
    handleQuickStatusChange(taskId, targetStatus)
  }

  const handleAddAttachment = () => {
    if (!attachmentLabel.trim() || !attachmentUrl.trim()) return
    const newAttachments = [
      ...(selectedTask.attachments || []),
      { label: attachmentLabel.trim(), url: attachmentUrl.trim() },
    ]
    setSelectedTask({ ...selectedTask, attachments: newAttachments })
    setAttachmentLabel('')
    setAttachmentUrl('')
  }

  const handleRemoveAttachment = (index) => {
    const newAttachments = (selectedTask.attachments || []).filter(
      (_, i) => i !== index
    )
    setSelectedTask({ ...selectedTask, attachments: newAttachments })
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || !selectedTask) return
    try {
      const res = await api.post(`/comments/task/${selectedTask._id}`, {
        body: newComment,
      })
      setComments([...comments, res.data])
      setNewComment('')
      showToast('Comment posted')
    } catch (err) {
      showToast('Failed to post comment', 'error')
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`)
      setComments(comments.filter((c) => c._id !== commentId))
      showToast('Comment deleted')
    } catch (err) {
      showToast('Failed to delete comment', 'error')
    }
  }

  const handleDeleteTask = async () => {
    if (!selectedTask) return
    try {
      await api.delete(`/tasks/${selectedTask._id}`)
      showToast('Task deleted')
      setDeleteTaskModalOpen(false)
      setDetailModalOpen(false)
      fetchProjectAndTasks()
    } catch (err) {
      showToast('Failed to delete task', 'error')
    }
  }

  const isDueSoon = (dateString) => {
    if (!dateString) return false
    const due = new Date(dateString)
    const now = new Date()
    const diffHours = (due - now) / (1000 * 60 * 60)
    return diffHours >= 0 && diffHours <= 48
  }

  const filteredTasks = tasks.filter((t) => {
    if (filterAssignee !== 'all') {
      const hasAssignee = (t.assigneeIds || []).some(
        (a) => (a._id || a).toString() === filterAssignee
      )
      if (!hasAssignee) return false
    }

    if (filterPriority !== 'all' && t.priority !== filterPriority) {
      return false
    }

    if (filterStatus !== 'all' && t.status !== filterStatus) {
      return false
    }

    if (myFocus) {
      const isMine = (t.assigneeIds || []).some(
        (a) => (a._id || a).toString() === user?.id
      )
      if (!isMine) return false
    }

    return true
  })

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <LoadingSkeleton count={4} />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-textSecondary mb-1">
            <Link to="/projects" className="hover:text-accent transition">
              Projects
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-textPrimary font-semibold">
              {project?.name || 'Project Board'}
            </span>
          </div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            BOARD & TASKS
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-surface border border-border rounded p-1 text-xs font-mono">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
                viewMode === 'kanban'
                  ? 'bg-accent text-canvas font-bold'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded transition ${
                viewMode === 'list'
                  ? 'bg-accent text-canvas font-bold'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setMyFocus(!myFocus)}
            className={`px-3 py-1.5 rounded text-xs font-mono transition flex items-center gap-1.5 border ${
              myFocus
                ? 'bg-accent text-canvas border-accent font-bold shadow-sm'
                : 'bg-surface border-border text-textSecondary hover:text-textPrimary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>My Focus (48h)</span>
          </button>

          <button
            onClick={() => openCreateModal('To Do')}
            className="px-3.5 py-1.5 rounded bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-surface border border-border text-xs font-mono">
        <div className="flex items-center gap-2 text-textSecondary">
          <Filter className="w-3.5 h-3.5 text-accent" />
          <span>Filters:</span>
        </div>

        <select
          value={filterAssignee}
          onChange={(e) => setFilterAssignee(e.target.value)}
          className="bg-surfaceLight border border-border rounded px-2.5 py-1 text-textPrimary focus:border-accent focus:outline-none"
        >
          <option value="all">All Assignees</option>
          {projectMembers.map((m) => (
            <option key={m.userId?._id} value={m.userId?._id}>
              {m.userId?.name}
            </option>
          ))}
        </select>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="bg-surfaceLight border border-border rounded px-2.5 py-1 text-textPrimary focus:border-accent focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-surfaceLight border border-border rounded px-2.5 py-1 text-textPrimary focus:border-accent focus:outline-none"
        >
          <option value="all">All Columns</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Review">Review</option>
          <option value="Done">Done</option>
        </select>

        {(filterAssignee !== 'all' ||
          filterPriority !== 'all' ||
          filterStatus !== 'all' ||
          myFocus) && (
          <button
            onClick={() => {
              setFilterAssignee('all')
              setFilterPriority('all')
              setFilterStatus('all')
              setMyFocus(false)
            }}
            className="text-[11px] text-priorityHigh hover:underline ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col)
            return (
              <div
                key={col}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col)}
                className="bg-surface/60 border border-border rounded-xl p-3 flex flex-col min-h-[500px]"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <span className="font-brand text-sm tracking-wide text-textPrimary uppercase">
                      {col}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-surfaceLight border border-border text-textSecondary">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => openCreateModal(col)}
                    className="p-1 rounded hover:bg-surfaceLight text-textSecondary hover:text-accent transition"
                    title={`Add task to ${col}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 flex-1">
                  {columnTasks.map((task) => {
                    const dueSoon = isDueSoon(task.dueDate)
                    return (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task._id)}
                        onClick={() => handleOpenDetail(task)}
                        className={`p-3.5 rounded-lg bg-surfaceLight border transition-all cursor-grab active:cursor-grabbing hover:border-accent/40 space-y-2.5 ${
                          dueSoon
                            ? 'border-priorityMedium/80 shadow-[0_0_10px_rgba(158,130,66,0.15)]'
                            : 'border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <PriorityBadge priority={task.priority} />
                          {task.attachments?.length > 0 && (
                            <span className="text-[10px] font-mono text-textSecondary flex items-center gap-0.5">
                              <Paperclip className="w-3 h-3" />
                              {task.attachments.length}
                            </span>
                          )}
                        </div>

                        <h4 className="font-mono text-xs font-semibold text-textPrimary leading-snug line-clamp-2">
                          {task.title}
                        </h4>

                        {task.labels?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {task.labels.map((lbl, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-surface border border-border text-textSecondary"
                              >
                                #{lbl}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-t border-border flex items-center justify-between font-mono text-xs">
                          <div className="flex items-center gap-1.5">
                            {task.dueDate ? (
                              <span
                                className={`text-[10px] flex items-center gap-1 ${
                                  dueSoon
                                    ? 'text-priorityMedium font-bold'
                                    : 'text-textSecondary'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            ) : (
                              <span className="text-[10px] text-textSecondary/40">
                                No date
                              </span>
                            )}
                          </div>

                          <div className="flex -space-x-1 overflow-hidden">
                            {(task.assigneeIds || []).map((a, i) => (
                              <PixelAvatar
                                key={i}
                                seed={a.avatarSeed || a.name || 'user'}
                                size={20}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {columnTasks.length === 0 && (
                    <div className="py-8 text-center font-mono text-xs text-textSecondary/40 border border-dashed border-border/60 rounded-lg">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden font-mono text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surfaceLight border-b border-border text-[11px] uppercase tracking-wider text-textSecondary">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Assignees</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTasks.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-surfaceLight/50 transition cursor-pointer"
                    onClick={() => handleOpenDetail(t)}
                  >
                    <td className="p-3 font-semibold text-textPrimary">
                      {t.title}
                    </td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={t.status}
                        onChange={(e) =>
                          handleQuickStatusChange(t._id, e.target.value)
                        }
                        className="bg-surfaceLight border border-border rounded px-2 py-1 text-xs text-textPrimary focus:border-accent focus:outline-none"
                      >
                        {columns.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {(t.assigneeIds || []).map((a, i) => (
                          <PixelAvatar
                            key={i}
                            seed={a.avatarSeed || 'user'}
                            size={20}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-textSecondary">
                      {t.dueDate
                        ? new Date(t.dueDate).toLocaleDateString()
                        : 'None'}
                    </td>
                    <td
                      className="p-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => handleOpenDetail(t)}
                        className="px-2.5 py-1 rounded bg-surfaceLight border border-border hover:border-accent text-accent text-[11px] transition"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement user login session"
              required
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
            />
          </div>

          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the task..."
              rows={3}
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Column
              </label>
              <select
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
                Assignee
              </label>
              <select
                multiple
                value={selectedAssignees}
                onChange={(e) => {
                  const opts = Array.from(
                    e.target.selectedOptions,
                    (o) => o.value
                  )
                  setSelectedAssignees(opts)
                }}
                className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition h-20"
              >
                {projectMembers.map((m) => (
                  <option key={m.userId?._id} value={m.userId?._id}>
                    {m.userId?.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-textSecondary uppercase tracking-wider mb-1.5">
              Labels (Press Enter to add)
            </label>
            <input
              type="text"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={handleAddLabel}
              placeholder="e.g. backend, urgent"
              className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
            />
            {labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {labels.map((l, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-surface border border-border text-textPrimary"
                  >
                    #{l}
                    <button
                      type="button"
                      onClick={() => handleRemoveLabel(l)}
                      className="text-textSecondary hover:text-priorityHigh"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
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
              <span>Create Task</span>
            </button>
          </div>
        </form>
      </Modal>

      {selectedTask && (
        <Modal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          title="Task Details"
        >
          <div className="space-y-5 font-mono text-xs max-h-[75vh] overflow-y-auto pr-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={selectedTask.priority} />
                <StatusBadge status={selectedTask.status} />
              </div>
              <button
                onClick={() => setDeleteTaskModalOpen(true)}
                className="text-textSecondary hover:text-priorityHigh transition p-1"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateTaskDetail} className="space-y-4">
              <div>
                <label className="block text-textSecondary uppercase tracking-wider mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={selectedTask.title}
                  onChange={(e) =>
                    setSelectedTask({ ...selectedTask, title: e.target.value })
                  }
                  required
                  className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-textSecondary uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  value={selectedTask.description || ''}
                  onChange={(e) =>
                    setSelectedTask({
                      ...selectedTask,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-textSecondary uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={selectedTask.status}
                    onChange={(e) =>
                      setSelectedTask({
                        ...selectedTask,
                        status: e.target.value,
                      })
                    }
                    className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
                  >
                    {columns.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-textSecondary uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={selectedTask.priority}
                    onChange={(e) =>
                      setSelectedTask({
                        ...selectedTask,
                        priority: e.target.value,
                      })
                    }
                    className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-textSecondary uppercase tracking-wider mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={
                    selectedTask.dueDate
                      ? selectedTask.dueDate.split('T')[0]
                      : ''
                  }
                  onChange={(e) =>
                    setSelectedTask({
                      ...selectedTask,
                      dueDate: e.target.value,
                    })
                  }
                  className="w-full bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
                />
              </div>

              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-textSecondary uppercase tracking-wider">
                    Attachments
                  </label>
                </div>

                {(selectedTask.attachments || []).map((att, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded bg-surfaceLight border border-border mb-2"
                  >
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline flex items-center gap-1.5 truncate"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{att.label || att.url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(i)}
                      className="text-textSecondary hover:text-priorityHigh"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={attachmentLabel}
                    onChange={(e) => setAttachmentLabel(e.target.value)}
                    placeholder="Doc label"
                    className="flex-1 bg-canvas border border-border rounded px-2.5 py-1.5 text-textPrimary focus:border-accent focus:outline-none"
                  />
                  <input
                    type="url"
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-canvas border border-border rounded px-2.5 py-1.5 text-textPrimary focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddAttachment}
                    className="px-3 py-1.5 rounded bg-surfaceLight border border-border text-accent hover:border-accent transition"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-accent hover:bg-accentHover text-canvas font-bold transition"
                >
                  Save Task
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex items-center gap-2 text-textSecondary uppercase tracking-wider text-[11px]">
                <MessageSquare className="w-3.5 h-3.5 text-accent" />
                <span>Comments ({comments.length})</span>
              </div>

              {loadingComments ? (
                <div className="py-2 text-center text-textSecondary">
                  Loading discussion...
                </div>
              ) : comments.length === 0 ? (
                <p className="text-textSecondary text-[11px] py-1">
                  No comments yet. Start the discussion below.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {comments.map((c) => {
                    const isAuthor =
                      c.userId?._id === user?.id || c.userId === user?.id
                    return (
                      <div
                        key={c._id}
                        className="p-2.5 rounded bg-surfaceLight border border-border space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <PixelAvatar
                              seed={c.userId?.avatarSeed || 'author'}
                              size={20}
                            />
                            <span className="font-semibold text-textPrimary">
                              {c.userId?.name || 'User'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-textSecondary">
                            <span>
                              {new Date(c.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isAuthor && (
                              <button
                                onClick={() => handleDeleteComment(c._id)}
                                className="hover:text-priorityHigh text-textSecondary"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-textPrimary text-xs leading-relaxed">
                          {c.body}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}

              <form onSubmit={handleAddComment} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 bg-canvas border border-border rounded px-3 py-2 text-textPrimary focus:border-accent focus:outline-none transition"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-surfaceLight border border-border hover:border-accent text-accent font-bold transition"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmModal
        isOpen={deleteTaskModalOpen}
        onClose={() => setDeleteTaskModalOpen(false)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task and its comments?"
      />
    </div>
  )
}
