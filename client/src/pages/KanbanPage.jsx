import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  FolderKanban,
  List,
  Plus,
  Filter,
  Clock,
  MessageSquare,
  Paperclip,
  Trash2,
  X,
  ExternalLink,
  ChevronRight,
  Loader2,
  Check,
  UserPlus,
  Copy,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import PixelAvatar from '../components/pixel/PixelAvatar'
import XpProgressBar from '../components/pixel/XpProgressBar'
import { useToast } from '../components/Toast'

function PixelLeafAccent() {
  const pixels = [
    [6, 1, 4, 2, '#1DB954'],
    [4, 3, 6, 2, '#2C5237'],
    [2, 5, 8, 3, '#1E3826'],
    [5, 4, 3, 2, '#3D6E4B'],
    [4, 8, 5, 2, '#142419'],
    [3, 10, 2, 3, '#2C5237'],
    [2, 13, 1, 2, '#1E3826'],
  ]

  return (
    <svg
      width="16"
      height="16"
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

export default function KanbanPage() {
  const { projectId } = useParams()
  const { user } = useAuth()
  const { activeWorkspace } = useWorkspace()
  const { showToast } = useToast()

  const currentUserId = user?._id || user?.id

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [projectMembers, setProjectMembers] = useState([])
  const [commentCounts, setCommentCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('kanban')

  const [filterAssignee, setFilterAssignee] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [myFocus, setMyFocus] = useState(false)

  const [inviteModalOpen, setInviteModalOpen] = useState(false)
  const [copiedInvite, setCopiedInvite] = useState(false)

  const [createModalOpen, setCreateModalOpen] = useState(false)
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

  useOvergrowth(loading ? null : tasks.length)

  const columns = ['To Do', 'In Progress', 'Review', 'Done']

  const loadCommentCounts = async (taskList) => {
    if (!taskList || taskList.length === 0) return
    const entries = await Promise.all(
      taskList.map(async (t) => {
        try {
          const res = await api.get(`/comments/task/${t._id}`)
          return [t._id, (res.data || []).length]
        } catch {
          return [t._id, 0]
        }
      })
    )
    const map = {}
    entries.forEach(([id, count]) => {
      map[id] = count
    })
    setCommentCounts(map)
  }

  const fetchProjectAndTasks = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
      ])
      setProject(projRes.data)
      setTasks(tasksRes.data)
      loadCommentCounts(tasksRes.data)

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

  const memberById = {}
  projectMembers.forEach((m) => {
    const uid = m.userId?._id || m.userId
    if (uid) {
      memberById[uid] = {
        _id: uid,
        name: m.userId?.name || 'Member',
        avatarSeed: m.userId?.avatarSeed || m.userId?.name || 'user',
        role: m.role || '',
      }
    }
  })

  const resolveAssignee = (a) => {
    if (!a) return { name: 'Member', avatarSeed: 'user', role: '' }
    const id = typeof a === 'string' ? a : a._id
    if (id && memberById[id]) return memberById[id]
    return {
      _id: id,
      name: a.name || 'Member',
      avatarSeed: a.avatarSeed || a.name || 'user',
      role: a.role || '',
    }
  }

  const openCreateModal = (colStatus = 'To Do') => {
    setTitle('')
    setDescription('')
    setPriority('Medium')
    setTaskStatus(colStatus)
    setDueDate('')
    setSelectedAssignees(currentUserId ? [currentUserId] : [])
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
    setSelectedTask({
      ...task,
      assigneeIds: (task.assigneeIds || []).map((a) => a._id || a),
    })
    setDetailModalOpen(true)
    setLoadingComments(true)
    try {
      const res = await api.get(`/comments/task/${task._id}`)
      setComments(res.data)
      setCommentCounts((prev) => ({ ...prev, [task._id]: (res.data || []).length }))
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
      await api.put(`/tasks/${selectedTask._id}`, {
        title: selectedTask.title,
        description: selectedTask.description,
        priority: selectedTask.priority,
        status: selectedTask.status,
        dueDate: selectedTask.dueDate || undefined,
        assigneeIds: (selectedTask.assigneeIds || []).map((a) => a._id || a),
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
      await api.post(`/comments/task/${selectedTask._id}`, {
        body: newComment,
      })
      const refreshed = await api.get(`/comments/task/${selectedTask._id}`)
      setComments(refreshed.data)
      setCommentCounts((prev) => ({
        ...prev,
        [selectedTask._id]: (refreshed.data || []).length,
      }))
      setNewComment('')
      showToast('Comment posted')
    } catch (err) {
      showToast('Failed to post comment', 'error')
    }
  }

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`)
      const next = comments.filter((c) => c._id !== commentId)
      setComments(next)
      if (selectedTask) {
        setCommentCounts((prev) => ({ ...prev, [selectedTask._id]: next.length }))
      }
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

  const handleCopyInvite = () => {
    if (!activeWorkspace?.inviteCode) return
    navigator.clipboard.writeText(activeWorkspace.inviteCode)
    setCopiedInvite(true)
    showToast(`Copied invite code ${activeWorkspace.inviteCode}`)
    setTimeout(() => setCopiedInvite(false), 2000)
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
        (a) => (a._id || a).toString() === currentUserId
      )
      if (!isMine) return false
    }

    return true
  })

  const doneTasksCount = tasks.filter((t) => t.status === 'Done').length
  const projectProgress =
    tasks.length > 0 ? Math.round((doneTasksCount / tasks.length) * 100) : 0

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <LoadingSkeleton count={4} />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="p-4 rounded-xl bg-[#121614] border border-[#242E28] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#8F9E94]">
            <Link to="/projects" className="hover:text-[#1DB954] transition">
              Projects
            </Link>
            <ChevronRight className="w-3 h-3" />
            <Link
              to={`/projects/${projectId}`}
              className="hover:text-[#1DB954] transition"
            >
              Overview
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-[#EAEFEA] font-medium">Board</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            <h1 className="font-brand font-bold text-3xl uppercase tracking-wider text-[#EAEFEA] flex items-center gap-2.5">
              <PixelLeafAccent />
              <span>PROJECT: {project?.name || 'BOARD'}</span>
            </h1>
            <XpProgressBar percentage={projectProgress} inline={true} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMyFocus(!myFocus)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition flex items-center gap-2 border ${
              myFocus
                ? 'bg-[#1DB954]/15 border-[#1DB954] text-[#EAEFEA]'
                : 'bg-[#161B18] border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA]'
            }`}
          >
            <span>My Focus</span>
            <span
              className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                myFocus ? 'bg-[#1DB954] justify-end' : 'bg-[#242E28] justify-start'
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-[#0A0D0B]" />
            </span>
          </button>

          {projectMembers.length > 0 && (
            <div className="hidden sm:flex items-center -space-x-2 px-1">
              {projectMembers.slice(0, 5).map((m) => (
                <PixelAvatar
                  key={m._id}
                  seed={m.userId?.avatarSeed || m.userId?.name || 'user'}
                  role={m.role}
                  size={28}
                  showOnlineDot={true}
                />
              ))}
            </div>
          )}

          <div className="flex items-center bg-[#161B18] border border-[#242E28] rounded-lg p-1 text-xs font-mono">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition ${
                viewMode === 'kanban'
                  ? 'bg-[#1DB954] text-[#0A0D0B] font-bold'
                  : 'text-[#8F9E94] hover:text-[#EAEFEA]'
              }`}
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition ${
                viewMode === 'list'
                  ? 'bg-[#1DB954] text-[#0A0D0B] font-bold'
                  : 'text-[#8F9E94] hover:text-[#EAEFEA]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/50 text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#1DB954]" />
            <span>+ Invite</span>
          </button>

          <button
            onClick={() => openCreateModal('To Do')}
            className="px-3.5 py-1.5 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ New Task</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#121614] border border-[#242E28] text-xs font-mono">
        <div className="flex items-center gap-2 text-[#8F9E94]">
          <Filter className="w-3.5 h-3.5 text-[#1DB954]" />
          <span>Filters:</span>
        </div>

        <select
          value={filterAssignee}
          onChange={(e) => setFilterAssignee(e.target.value)}
          className="bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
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
          className="bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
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
            className="text-[11px] text-[#E0917E] hover:underline ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col)
            const isDoneColumn = col === 'Done'
            return (
              <div
                key={col}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col)}
                className="bg-[#121614] border border-[#222B25] rounded-xl p-3.5 flex flex-col min-h-[520px]"
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#242E28]">
                  <div className="flex items-center gap-2">
                    <span className="font-brand font-bold text-lg tracking-wider text-[#EAEFEA] uppercase">
                      {col}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#161B18] border border-[#242E28] text-[#8F9E94]">
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => openCreateModal(col)}
                    className="p-1 rounded-lg hover:bg-[#161B18] text-[#8F9E94] hover:text-[#1DB954] transition"
                    title={`Add task to ${col}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 flex-1">
                  {columnTasks.map((task) => {
                    const dueSoon = !isDoneColumn && isDueSoon(task.dueDate)
                    const taskDone = task.status === 'Done'
                    const count = commentCounts[task._id] ?? 0
                    return (
                      <div
                        key={task._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task._id)}
                        onClick={() => handleOpenDetail(task)}
                        className={`p-3.5 rounded-lg bg-[#171C19] border transition-all duration-150 cursor-grab active:cursor-grabbing hover:-translate-y-0.5 hover:border-[#1DB954]/50 space-y-2.5 ${
                          dueSoon ? 'border-[#9E8242]/70' : 'border-[#26322B]'
                        } ${taskDone ? 'opacity-70' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <PriorityBadge priority={task.priority} />
                          <div className="flex items-center gap-2">
                            {taskDone && (
                              <span className="w-5 h-5 rounded-full bg-[#1DB954]/20 border border-[#1DB954]/50 text-[#1DB954] flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                            {task.attachments?.length > 0 && (
                              <span className="text-[10px] font-mono text-[#8F9E94] flex items-center gap-0.5">
                                <Paperclip className="w-3 h-3" />
                                {task.attachments.length}
                              </span>
                            )}
                          </div>
                        </div>

                        <h4
                          className={`font-mono text-xs font-semibold leading-snug line-clamp-2 ${
                            taskDone ? 'text-[#8F9E94] line-through' : 'text-[#EAEFEA]'
                          }`}
                        >
                          {task.title}
                        </h4>

                        {task.labels?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {task.labels.map((lbl, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#121614] border border-[#242E28] text-[#8F9E94]"
                              >
                                #{lbl}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="pt-2 border-t border-[#242E28] flex items-center justify-between font-mono text-xs">
                          <div className="flex items-center gap-2.5">
                            {task.dueDate ? (
                              <span
                                className={`text-[10px] flex items-center gap-1 ${
                                  dueSoon
                                    ? 'text-[#D4B86A] font-semibold'
                                    : 'text-[#8F9E94]'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            ) : (
                              <span className="text-[10px] text-[#8F9E94]/50">
                                No date
                              </span>
                            )}
                            <span className="text-[10px] text-[#8F9E94] flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {count}
                            </span>
                          </div>

                          <div className="flex -space-x-1.5 overflow-visible">
                            {(task.assigneeIds || []).slice(0, 3).map((a, i) => {
                              const resolved = resolveAssignee(a)
                              return (
                                <PixelAvatar
                                  key={i}
                                  seed={resolved.avatarSeed}
                                  role={resolved.role}
                                  size={22}
                                />
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {columnTasks.length === 0 && (
                    <div className="py-8 text-center font-mono text-xs text-[#8F9E94]/50 border border-dashed border-[#242E28] rounded-lg">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-[#121614] border border-[#242E28] rounded-xl overflow-hidden font-mono text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#161B18] border-b border-[#242E28] text-[11px] uppercase tracking-wider text-[#8F9E94]">
                <tr>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">Assignees</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#242E28]">
                {filteredTasks.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-[#161B18]/60 transition cursor-pointer"
                    onClick={() => handleOpenDetail(t)}
                  >
                    <td className="p-3.5 font-semibold text-[#EAEFEA]">
                      <div className="flex items-center gap-2">
                        {t.status === 'Done' && (
                          <Check className="w-3.5 h-3.5 text-[#1DB954] shrink-0" />
                        )}
                        <span className={t.status === 'Done' ? 'line-through text-[#8F9E94]' : ''}>
                          {t.title}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={t.status}
                        onChange={(e) =>
                          handleQuickStatusChange(t._id, e.target.value)
                        }
                        className="bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1 text-xs text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
                      >
                        {columns.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center -space-x-1.5">
                        {(t.assigneeIds || []).map((a, i) => {
                          const resolved = resolveAssignee(a)
                          return (
                            <PixelAvatar
                              key={i}
                              seed={resolved.avatarSeed}
                              role={resolved.role}
                              size={24}
                            />
                          )
                        })}
                      </div>
                    </td>
                    <td className="p-3.5 text-[#8F9E94]">
                      {t.dueDate
                        ? new Date(t.dueDate).toLocaleDateString()
                        : 'None'}
                    </td>
                    <td
                      className="p-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => handleOpenDetail(t)}
                        className="px-2.5 py-1 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954] text-[#1DB954] text-[11px] transition"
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
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Invite Team Members"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 font-mono text-xs">
          <p className="text-[#8F9E94] leading-relaxed">
            Share this workspace invite code with teammates so they can join{' '}
            <span className="text-[#EAEFEA] font-semibold">
              {activeWorkspace?.name || 'this workspace'}
            </span>
            .
          </p>

          <div className="p-3.5 rounded-lg bg-[#0C100E] border border-[#26322B] flex items-center justify-between gap-3">
            <span className="text-sm font-bold tracking-widest text-[#1DB954]">
              {activeWorkspace?.inviteCode || 'MOSS-492'}
            </span>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="px-3 py-1.5 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold flex items-center gap-1.5 transition"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#242E28]">
            <Link
              to="/team"
              onClick={() => setInviteModalOpen(false)}
              className="text-[#1DB954] hover:underline"
            >
              Manage Team Roster →
            </Link>
            <button
              type="button"
              onClick={() => setInviteModalOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-[#161B18] border border-[#242E28] text-[#8F9E94] hover:text-[#EAEFEA] transition"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement user login session"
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
              placeholder="Detailed description of the task..."
              rows={3}
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Column
              </label>
              <select
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              >
                {columns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Assignees
              </label>
              <div className="bg-[#0C100E] border border-[#26322B] rounded-lg p-2 max-h-24 overflow-y-auto space-y-1.5">
                {projectMembers.map((m) => {
                  const uid = m.userId?._id
                  const checked = selectedAssignees.includes(uid)
                  return (
                    <label
                      key={uid}
                      className="flex items-center gap-2 text-[11px] text-[#EAEFEA] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAssignees([...selectedAssignees, uid])
                          } else {
                            setSelectedAssignees(
                              selectedAssignees.filter((id) => id !== uid)
                            )
                          }
                        }}
                        className="accent-[#1DB954]"
                      />
                      <span className="truncate">{m.userId?.name}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
              Labels (Press Enter to add)
            </label>
            <input
              type="text"
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={handleAddLabel}
              placeholder="e.g. backend, urgent"
              className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
            />
            {labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {labels.map((l, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-[#161B18] border border-[#242E28] text-[#EAEFEA]"
                  >
                    #{l}
                    <button
                      type="button"
                      onClick={() => handleRemoveLabel(l)}
                      className="text-[#8F9E94] hover:text-[#E0917E]"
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
          maxWidth="max-w-xl"
        >
          <div className="space-y-5 font-mono text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PriorityBadge priority={selectedTask.priority} />
                <StatusBadge status={selectedTask.status} />
              </div>
              <button
                onClick={() => setDeleteTaskModalOpen(true)}
                className="text-[#8F9E94] hover:text-[#E0917E] transition p-1.5 rounded-lg hover:bg-[#161B18]"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateTaskDetail} className="space-y-4">
              <div>
                <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={selectedTask.title}
                  onChange={(e) =>
                    setSelectedTask({ ...selectedTask, title: e.target.value })
                  }
                  required
                  className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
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
                  className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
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
                    className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
                  >
                    {columns.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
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
                    className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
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
                    className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1">
                    Assignees
                  </label>
                  <div className="bg-[#0C100E] border border-[#26322B] rounded-lg p-2 max-h-20 overflow-y-auto space-y-1">
                    {projectMembers.map((m) => {
                      const uid = m.userId?._id
                      const currentIds = (selectedTask.assigneeIds || []).map(
                        (a) => a._id || a
                      )
                      const checked = currentIds.includes(uid)
                      return (
                        <label
                          key={uid}
                          className="flex items-center gap-2 text-[11px] text-[#EAEFEA] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const nextIds = e.target.checked
                                ? [...currentIds, uid]
                                : currentIds.filter((id) => id !== uid)
                              setSelectedTask({
                                ...selectedTask,
                                assigneeIds: nextIds,
                              })
                            }}
                            className="accent-[#1DB954]"
                          />
                          <span className="truncate">{m.userId?.name}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#242E28]">
                <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-2">
                  Attachments
                </label>

                {(selectedTask.attachments || []).map((att, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#161B18] border border-[#242E28] mb-2"
                  >
                    <a
                      href={att.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1DB954] hover:underline flex items-center gap-1.5 truncate"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{att.label || att.url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(i)}
                      className="text-[#8F9E94] hover:text-[#E0917E]"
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
                    className="flex-1 bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
                  />
                  <input
                    type="url"
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddAttachment}
                    className="px-3 py-1.5 rounded-lg bg-[#161B18] border border-[#242E28] text-[#1DB954] hover:border-[#1DB954] transition"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold transition"
                >
                  Save Task
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-[#242E28] space-y-3">
              <div className="flex items-center gap-2 text-[#8F9E94] uppercase tracking-wider text-[11px]">
                <MessageSquare className="w-3.5 h-3.5 text-[#1DB954]" />
                <span>Comments ({comments.length})</span>
              </div>

              {loadingComments ? (
                <div className="py-2 text-center text-[#8F9E94]">
                  Loading discussion...
                </div>
              ) : comments.length === 0 ? (
                <p className="text-[#8F9E94] text-[11px] py-1">
                  No comments yet. Start the discussion below.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {comments.map((c) => {
                    const commentAuthorId = c.userId?._id || c.userId
                    const isAuthor = commentAuthorId === currentUserId
                    const resolvedAuthor = memberById[commentAuthorId] || {}
                    return (
                      <div
                        key={c._id}
                        className="p-2.5 rounded-lg bg-[#161B18] border border-[#242E28] space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <PixelAvatar
                              seed={
                                c.userId?.avatarSeed ||
                                resolvedAuthor.avatarSeed ||
                                c.userId?.name ||
                                'author'
                              }
                              role={resolvedAuthor.role || ''}
                              size={22}
                            />
                            <span className="font-semibold text-[#EAEFEA]">
                              {c.userId?.name || resolvedAuthor.name || 'User'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-[#8F9E94]">
                            <span>
                              {new Date(c.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isAuthor && (
                              <button
                                onClick={() => handleDeleteComment(c._id)}
                                className="hover:text-[#E0917E] text-[#8F9E94]"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-[#EAEFEA] text-xs leading-relaxed">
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
                  className="flex-1 bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954] text-[#1DB954] font-bold transition"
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
