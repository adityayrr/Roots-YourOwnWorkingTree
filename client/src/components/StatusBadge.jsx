export default function StatusBadge({ status }) {
  const styles = {
    'To Do': 'bg-[#161B18] text-[#8F9E94] border-[#242E28]',
    'In Progress': 'bg-[#1DB954]/10 text-[#1DB954] border-[#1DB954]/40',
    Review: 'bg-[#9E8242]/15 text-[#D4B86A] border-[#9E8242]/45',
    Done: 'bg-[#1DB954]/20 text-[#1DB954] border-[#1DB954]/50',
  }

  const className = styles[status] || styles['To Do']

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-mono font-medium rounded-full border ${className}`}
    >
      {status}
    </span>
  )
}
