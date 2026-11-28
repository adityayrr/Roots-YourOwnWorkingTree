export default function StatusBadge({ status }) {
  const styles = {
    'To Do': 'bg-track text-textSecondary border-border',
    'In Progress': 'bg-vine text-accent border-moss',
    'Review': 'bg-yellow-900/30 text-priorityMedium border-priorityMedium/30',
    'Done': 'bg-moss/30 text-accent border-accent/30'
  }

  const className = styles[status] || styles['To Do']

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${className}`}>
      {status}
    </span>
  )
}
