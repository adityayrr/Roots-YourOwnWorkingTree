export default function XPBar({ percentage = 0, label = '' }) {
  const segments = 20
  const filledSegments = Math.round((percentage / 100) * segments)

  return (
    <div className="w-full">
      {label && <span className="text-xs text-textSecondary mb-1 block">{label}</span>}
      <div className="flex gap-0.5 h-4 bg-track rounded overflow-hidden border border-border">
        {Array.from({ length: segments }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 transition-colors duration-300 ${
              i < filledSegments ? 'bg-accent' : 'bg-track'
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-textSecondary mt-1 block text-right">{Math.round(percentage)}%</span>
    </div>
  )
}
