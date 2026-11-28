export default function PriorityBadge({ priority }) {
  const colors = {
    high: 'bg-priorityHigh',
    medium: 'bg-priorityMedium',
    low: 'bg-priorityLow'
  }

  const bgClass = colors[priority?.toLowerCase()] || colors.low

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium text-white rounded ${bgClass}`}>
      {priority}
    </span>
  )
}
