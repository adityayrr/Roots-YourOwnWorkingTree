import { useState, useEffect } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckSquare,
  Flag,
  Clock,
  X,
} from 'lucide-react'
import { useWorkspace } from '../context/WorkspaceContext'
import api from '../services/api'
import LoadingSkeleton from '../components/LoadingSkeleton'
import PriorityBadge from '../components/PriorityBadge'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'

export default function CalendarPage() {
  const { activeWorkspace } = useWorkspace()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState([])
  const [milestones, setMilestones] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDayEvents, setSelectedDayEvents] = useState(null)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const fetchCalendarData = async () => {
    if (!activeWorkspace?._id) return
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="font-brand text-2xl font-bold tracking-wider text-textPrimary">
            CALENDAR SCHEDULE
          </h1>
          <p className="font-mono text-xs text-textSecondary mt-1">
            Chamber task deadlines and project release milestones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-surface border border-border rounded px-3 py-1.5 font-mono text-xs">
            <button
              onClick={prevMonth}
              className="text-textSecondary hover:text-textPrimary transition p-1"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-brand text-sm tracking-wider text-accent min-w-[130px] text-center font-bold">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={nextMonth}
              className="text-textSecondary hover:text-textPrimary transition p-1"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1.5 rounded bg-surface border border-border hover:border-accent text-xs font-mono text-textPrimary hover:text-accent transition"
          >
            Today
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="grid grid-cols-7 border-b border-border bg-surfaceLight font-mono text-[11px] text-center text-textSecondary font-semibold">
            {dayHeaders.map((dh) => (
              <div key={dh} className="py-2.5 border-r last:border-r-0 border-border">
                {dh}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 auto-rows-fr font-mono text-xs divide-x divide-y divide-border">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="min-h-[100px] p-2 bg-canvas/30"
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
                  className={`min-h-[105px] p-2 flex flex-col justify-between transition-colors ${
                    hasEvents
                      ? 'cursor-pointer hover:bg-surfaceLight/60'
                      : 'hover:bg-surfaceLight/20'
                  } ${todayCheck ? 'bg-accent/5 ring-1 ring-inset ring-accent' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        todayCheck
                          ? 'bg-accent text-canvas'
                          : 'text-textPrimary'
                      }`}
                    >
                      {day}
                    </span>
                    {hasEvents && (
                      <span className="text-[10px] text-textSecondary">
                        {dayTasks.length + dayMilestones.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 overflow-hidden">
                    {dayMilestones.slice(0, 2).map((m) => (
                      <div
                        key={m._id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded bg-priorityMedium/20 border border-priorityMedium/40 text-priorityMedium flex items-center gap-1"
                      >
                        <Flag className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{m.title}</span>
                      </div>
                    ))}

                    {dayTasks.slice(0, 2).map((t) => (
                      <div
                        key={t._id}
                        className="truncate text-[10px] px-1.5 py-0.5 rounded bg-accent/15 border border-accent/30 text-accent flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span className="truncate">{t.title}</span>
                      </div>
                    ))}

                    {dayTasks.length + dayMilestones.length > 4 && (
                      <div className="text-[9px] text-textSecondary text-right">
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
                <div className="flex items-center gap-1.5 text-priorityMedium text-[11px] uppercase tracking-wider mb-2 font-bold">
                  <Flag className="w-3.5 h-3.5" />
                  <span>Milestones</span>
                </div>
                <div className="space-y-2">
                  {selectedDayEvents.milestones.map((m) => (
                    <div
                      key={m._id}
                      className="p-3 rounded bg-surfaceLight border border-border space-y-1"
                    >
                      <div className="font-semibold text-textPrimary">
                        {m.title}
                      </div>
                      {m.description && (
                        <p className="text-textSecondary text-[11px]">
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
                <div className="flex items-center gap-1.5 text-accent text-[11px] uppercase tracking-wider mb-2 font-bold">
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Tasks Due</span>
                </div>
                <div className="space-y-2">
                  {selectedDayEvents.tasks.map((t) => (
                    <div
                      key={t._id}
                      className="p-3 rounded bg-surfaceLight border border-border flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-textPrimary truncate">
                          {t.title}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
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
