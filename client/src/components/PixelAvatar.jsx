export default function PixelAvatar({ seed = '', size = 36, online = false }) {
  const hash = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const grid = []
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const val = (hash * (row * 3 + col + 1) + row * 7 + col * 13) % 2
      grid.push({ row, col, filled: val === 1 })
    }
  }

  const cellSize = size / 5
  const colors = ['#1DB954', '#1F3B28', '#2D5238']

  return (
    <div className="relative inline-block">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded">
        <rect width={size} height={size} fill="#121614" />
        {grid.map(({ row, col, filled }, i) => {
          if (!filled) return null
          const color = colors[(row + col) % colors.length]
          return (
            <g key={i}>
              <rect x={col * cellSize} y={row * cellSize} width={cellSize} height={cellSize} fill={color} />
              <rect x={(4 - col) * cellSize} y={row * cellSize} width={cellSize} height={cellSize} fill={color} />
            </g>
          )
        })}
      </svg>
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-accent border-2 border-surface rounded-full" />
      )}
    </div>
  )
}
