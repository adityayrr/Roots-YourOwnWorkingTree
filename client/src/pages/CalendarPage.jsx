import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CheckSquare, Flag } from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import EmptyState from '../components/EmptyState'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'

export default function CalendarPage() {
  const { activeWorkspace } = useWorkspace()
  const navigate = useNavigate()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState([])
  const [milestones, setMilestones] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDayEvents, setSelectedDayEvents] = useState(null)

  useOvergrowth(6)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const fetchCalendarData = async () => {
    if (!activeWorkspace?._id) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const projRes = await api.get(`/projects/workspace/${activeWorkspace._id}`)
      const projectList = projRes.data || []

      const taskPromises = projectList.map((p) =>
        api.get(`/tasks/project/${p._id}`).catch(() => ({ data: [] }))
      )
      const milestonePromises = projectList.map((p) =>
        api.get(`/milestones/project/${p._id}`).catch(() => ({ data: [] }))
      )

      const [taskResponses, milestoneResponses] = await Promise.all([
        Promise.all(taskPromises),
        Promise.all(milestonePromises),
      ])

      const allTasks = taskResponses.flatMap((r) => r.data || [])
      const allMilestones = milestoneResponses.flatMap((r) => r.data || [])

      setTasks(allTasks)
      setMilestones(allMilestones)
    } catch (err) {
      setTasks([])
      setMilestones([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCalendarData()
  }, [activeWorkspace?._id])

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayIndex = new Date(year, month, 1).getDay()

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]

  const dayHeaders = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  const getEventsForDay = (day) => {
    const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`

    const dayTasks = tasks.filter((t) => {
      if (!t.dueDate) return false
      return t.dueDate.startsWith(dayStr)
    })

    const dayMilestones = milestones.filter((m) => {
      if (!m.dueDate) return false
      return m.dueDate.startsWith(dayStr)
    })

    return { tasks: dayTasks, milestones: dayMilestones }
  }

  const today = new Date()
  const isToday = (day) =>
    today.getFullYear() === year &&
    today.getMonth() === month &&
    today.getDate() === day

  if (!activeWorkspace) {
    return (
      <EmptyState
        title="No Workspace Selected"
        description="Select a workspace to inspect your project calendar schedule."
        actionLabel="View Workspaces"
        onAction={() => navigate('/workspaces')}
      />
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#242E28]">
        <div>
          <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
            CALENDAR SCHEDULE
          </h1>
          <p className="font-mono text-xs text-[#8F9E94] mt-1">
            Chamber task deadlines and project release milestones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#121614] border border-[#242E28] rounded-lg px-3 py-1.5 font-mono text-xs">
            <button
              onClick={prevMonth}
              className="text-[#8F9E94] hover:text-[#EAEFEA] transition p-1"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-brand font-bold text-base tracking-wider uppercase text-[#1DB954] min-w-[140px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={nextMonth}
              className="text-[#8F9E94] hover:text-[#EAEFEA] transition p-1"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3.5 py-2 rounded-lg bg-[#161B18] border border-[#242E28] hover:border-[#1DB954] text-xs font-mono text-[#EAEFEA] hover:text-[#1DB954] transition"
          >
            Today
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : (
        <div className="bg-[#121614] border border-[#242E28] rounded-xl overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[#242E28] bg-[#161B18] font-mono text-[11px] text-center text-[#8F9E94] font-semibold">
            {dayHeaders.map((dh) => (
              <div
                key={dh}
                className="py-2.5 border-r last:border-r-0 border-[#242E28]"
              >
                {dh}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 auto-rows-fr font-mono text-xs divide-x divide-y divide-[#242E28]">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="min-h-[105px] p-2 bg-[#0A0D0B]/50"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const { tasks: dayTasks, milestones: dayMilestones } =
                getEventsForDay(day)
              const hasEvents = dayTasks.length > 0 || dayMilestones.length > 0
              const todayCheck = isToday(day)

              return (
                <div
                  key={`day-${day}`}
                  onClick={() =>
                    hasEvents &&
                    setSelectedDayEvents({
                      day,
                      tasks: dayTasks,
                      milestones: dayMilestones,
                    })
                  }
                  className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors ${
                    hasEvents
                      ? 'cursor-pointer hover:bg-[#161B18]'
                      : 'hover:bg-[#161B18]/40'
                  } ${
                    todayCheck
                      ? 'bg-[#1DB954]/5 ring-1 ring-inset ring-[#1DB954]'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        todayCheck
                          ? 'bg-[#1DB954] text-[#0A0D0B]'
                          : 'text-[#EAEFEA]'
                      }`}
                    >
                      {day}
                    </span>
                    {hasEvents && (
                      <span className="text-[10px] text-[#8F9E94]">
                        {dayTasks.length + dayMilestones.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 overflow-hidden">
                    {dayMilestones.slice(0, 2).map((m) => (
                      <div
                        key={m._id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded bg-[#9E8242]/20 border border-[#9E8242]/50 text-[#D4B86A] flex items-center gap-1"
                      >
                        <Flag className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{m.title}</span>
                      </div>
                    ))}

                    {dayTasks.slice(0, 2).map((t) => (
                      <div
                        key={t._id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded bg-[#1DB954]/15 border border-[#1DB954]/45 text-[#1DB954] flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] shrink-0" />
                        <span className="truncate">{t.title}</span>
                      </div>
                    ))}

                    {dayTasks.length + dayMilestones.length > 4 && (
                      <div className="text-[9px] text-[#8F9E94] text-right">
                        +{dayTasks.length + dayMilestones.length - 4} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {selectedDayEvents && (
        <Modal
          isOpen={!!selectedDayEvents}
          onClose={() => setSelectedDayEvents(null)}
          title={`Events for ${monthNames[month]} ${selectedDayEvents.day}, ${year}`}
        >
          <div className="space-y-4 font-mono text-xs">
            {selectedDayEvents.milestones.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[#D4B86A] text-[11px] uppercase tracking-wider mb-2 font-bold">
                  <Flag className="w-3.5 h-3.5" />
                  <span>Milestones</span>
                </div>
                <div className="space-y-2">
                  {selectedDayEvents.milestones.map((m) => (
                    <div
                      key={m._id}
                      className="p-3 rounded-lg bg-[#161B18] border border-[#242E28] space-y-1"
                    >
                      <div className="font-semibold text-[#EAEFEA]">
                        {m.title}
                      </div>
                      {m.description && (
                        <p className="text-[#8F9E94] text-[11px]">
                          {m.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedDayEvents.tasks.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 text-[#1DB954] text-[11px] uppercase tracking-wider mb-2 font-bold">
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Tasks Due</span>
                </div>
                <div className="space-y-2">
                  {selectedDayEvents.tasks.map((t) => (
                    <div
                      key={t._id}
                      className="p-3 rounded-lg bg-[#161B18] border border-[#242E28] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[#EAEFEA] truncate">
                          {t.title}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <PriorityBadge priority={t.priority} />
                          <StatusBadge status={t.status} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
