export default function XpProgressBar({
  percentage = 0,
  label = '',
  inline = false,
  showLabel = true,
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0))
  const totalBlocks = 10
  const filledBlocks = Math.round((clamped / 100) * totalBlocks)
  const displayText = label || `${Math.round(clamped)}% COMPLETE`

  if (inline) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="flex items-center gap-1 p-1 bg-[#161B18] border border-[#242E28] rounded w-36 sm:w-44">
          {Array.from({ length: totalBlocks }).map((_, i) => (
            <div
              key={i}
              style={{ transitionDelay: `${i * 20}ms` }}
              className={`h-2.5 flex-1 rounded-[1px] transition-all duration-300 ${
                i < filledBlocks
                  ? 'bg-[#1DB954] scale-y-100'
                  : 'bg-[#0C100E] border border-[#1E2621]'
              }`}
            />
          ))}
        </div>
        {showLabel && (
          <span className="text-[11px] font-mono text-[#8F9E94] tracking-wider uppercase whitespace-nowrap">
            {displayText}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center gap-1 p-1 bg-[#161B18] border border-[#242E28] rounded">
        {Array.from({ length: totalBlocks }).map((_, i) => (
          <div
            key={i}
            style={{ transitionDelay: `${i * 20}ms` }}
            className={`h-3 flex-1 rounded-[1px] transition-all duration-300 ${
              i < filledBlocks
                ? 'bg-[#1DB954] scale-y-100'
                : 'bg-[#0C100E] border border-[#1E2621]'
            }`}
          />
        ))}
      </div>
      {showLabel && (
        <div className="flex justify-end mt-1.5">
          <span className="text-[11px] font-mono text-[#8F9E94] tracking-wider uppercase">
            {displayText}
          </span>
        </div>
      )}
    </div>
  )
}
