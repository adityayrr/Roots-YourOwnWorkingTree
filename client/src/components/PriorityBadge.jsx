export default function PriorityBadge({ priority }) {
  const key = (priority || 'low').toLowerCase()

  const config = {
    high: {
      label: 'HIGH',
      classes: 'text-[#E0917E] bg-[#A85A4A]/20 border-[#A85A4A]/50',
    },
    medium: {
      label: 'MED',
      classes: 'text-[#D4B86A] bg-[#9E8242]/20 border-[#9E8242]/50',
    },
    low: {
      label: 'LOW',
      classes: 'text-[#8E9F95] bg-[#5C6B63]/20 border-[#5C6B63]/50',
    },
  }

  const item = config[key] || config.low

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wider uppercase rounded border ${item.classes}`}
    >
      {item.label}
    </span>
  )
}
