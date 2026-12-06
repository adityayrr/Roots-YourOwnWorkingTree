import { useState, useRef } from 'react'
import { useWorkspace } from '../../context/WorkspaceContext'

const CAVE_WALL_PIXELS = [
  [0, 0, 64, 46, '#0B0F0C'],
  [0, 0, 12, 46, '#0E1410'],
  [52, 0, 12, 46, '#0E1410'],
  [0, 0, 7, 36, '#121914'],
  [57, 0, 7, 36, '#121914'],
  [12, 0, 6, 6, '#0E1410'],
  [46, 0, 6, 6, '#0E1410'],
]

const TOP_RIM_MOSS = [
  [0, 0, 64, 2, '#142419'],
  [0, 2, 18, 2, '#1E3826'],
  [24, 2, 16, 1, '#1E3826'],
  [46, 2, 18, 2, '#1E3826'],
  [3, 4, 5, 1, '#2C5237'],
  [54, 4, 6, 1, '#2C5237'],
]

const SWAY_VINE_LEFT = [
  [7, 2, 2, 13, '#142419'],
  [8, 3, 2, 14, '#1E3826'],
  [6, 7, 2, 2, '#2C5237'],
  [10, 10, 2, 2, '#3D6E4B'],
  [8, 17, 1, 3, '#2C5237'],
  [8, 20, 1, 1, '#1DB954'],
]

const SWAY_VINE_MID_LEFT = [
  [17, 2, 2, 9, '#1E3826'],
  [19, 5, 1, 2, '#2C5237'],
  [16, 8, 1, 2, '#3D6E4B'],
  [17, 11, 1, 2, '#2C5237'],
]

const SWAY_VINE_MID_RIGHT = [
  [44, 2, 2, 10, '#142419'],
  [45, 3, 1, 10, '#1E3826'],
  [43, 6, 1, 2, '#2C5237'],
  [46, 9, 2, 2, '#3D6E4B'],
  [45, 13, 1, 1, '#1DB954'],
]

const SWAY_VINE_RIGHT = [
  [55, 2, 2, 14, '#142419'],
  [54, 3, 2, 15, '#1E3826'],
  [52, 8, 2, 2, '#2C5237'],
  [56, 11, 2, 2, '#3D6E4B'],
  [54, 18, 1, 3, '#2C5237'],
  [54, 21, 1, 1, '#1DB954'],
]

const FLOOR_AND_FLORA_PIXELS = [
  [0, 35, 64, 11, '#121814'],
  [0, 37, 22, 9, '#17201A'],
  [42, 37, 22, 9, '#17201A'],
  [18, 33, 28, 13, '#1A241D'],
  [20, 35, 24, 11, '#141C16'],
  [0, 34, 18, 2, '#142419'],
  [46, 34, 18, 2, '#142419'],
  [18, 32, 28, 2, '#1E3826'],
  [21, 31, 22, 1, '#2C5237'],
  [2, 33, 12, 1, '#1E3826'],
  [4, 32, 6, 1, '#2C5237'],
  [50, 33, 12, 1, '#1E3826'],
  [53, 32, 6, 1, '#2C5237'],
  [6, 28, 1, 4, '#2C5237'],
  [5, 29, 1, 2, '#3D6E4B'],
  [7, 27, 1, 2, '#3D6E4B'],
  [8, 30, 1, 2, '#2C5237'],
  [56, 28, 1, 4, '#2C5237'],
  [55, 29, 1, 2, '#3D6E4B'],
  [57, 27, 1, 2, '#3D6E4B'],
  [54, 30, 1, 2, '#2C5237'],
  [15, 31, 1, 2, '#8F9E94'],
  [14, 29, 3, 2, '#1DB954'],
  [15, 29, 1, 1, '#3D6E4B'],
  [47, 31, 1, 2, '#5C6B63'],
  [46, 30, 3, 1, '#2C5237'],
  [47, 29, 1, 1, '#1DB954'],
]

const LANTERN_PIXELS = [
  [27, 18, 4, 1, '#4A5A51'],
  [28, 19, 2, 1, '#242E28'],
  [25, 20, 8, 1, '#4E6056'],
  [24, 21, 1, 10, '#4E6056'],
  [33, 21, 1, 10, '#3B4A42'],
  [24, 31, 10, 1, '#4E6056'],
  [25, 21, 8, 10, '#0B0F0C'],
  [26, 22, 1, 5, '#5D7267'],
  [25, 29, 8, 2, '#1B1713'],
  [25, 28, 8, 1, '#1E3826'],
  [26, 27, 3, 1, '#2C5237'],
  [28, 24, 2, 2, '#1DB954'],
  [29, 26, 1, 2, '#2C5237'],
  [30, 26, 1, 1, '#3D6E4B'],
]

const SPIRIT_PIXELS = [
  [38, 22, 1, 1, '#1DB954'],
  [38, 23, 1, 1, '#2C5237'],
  [37, 24, 4, 3, '#2C5237'],
  [38, 24, 2, 1, '#3D6E4B'],
  [37, 25, 1, 1, '#0A0D0B'],
  [39, 25, 1, 1, '#0A0D0B'],
  [41, 26, 1, 1, '#1DB954'],
  [38, 27, 1, 1, '#1E3826'],
  [40, 27, 1, 1, '#1E3826'],
]

function renderPixels(pixels) {
  return pixels.map(([x, y, w, h, fill], idx) => (
    <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
  ))
}

export default function SidebarCaveDiorama({
  onlineCount = 1,
  avgProgress = 0,
  workspaceName = '',
}) {
  const { activeWorkspace } = useWorkspace() || {}
  const containerRef = useRef(null)
  const [statusIdx, setStatusIdx] = useState(0)
  const [bursts, setBursts] = useState([])

  const resolvedName = workspaceName || activeWorkspace?.name
  const workspaceLabel = resolvedName ? resolvedName.toUpperCase() : 'NO WORKSPACE'

  const statusLines = [
    `${workspaceLabel} ONLINE • ${onlineCount} ACTIVE`,
    `MOSS GROWTH • ${Math.round(avgProgress)}%`,
    'SPORE SYNC • NOMINAL',
  ]

  const handleClick = (e) => {
    setStatusIdx((prev) => (prev + 1) % statusLines.length)

    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const baseX = ((e.clientX - rect.left) / rect.width) * 100
    const baseY = ((e.clientY - rect.top) / rect.height) * 100

    const batchId = Date.now() + Math.random()
    const offsets = [-9, -3, 4, 10]
    const spawned = offsets.map((tx, idx) => ({
      id: `${batchId}-${idx}`,
      left: `${Math.max(8, Math.min(92, baseX + tx * 0.6))}%`,
      top: `${Math.max(15, Math.min(82, baseY - idx * 2))}%`,
      tx: `${tx}px`,
      size: idx % 2 === 0 ? 3 : 2,
      delay: `${idx * 70}ms`,
    }))

    setBursts((prev) => [...prev.slice(-12), ...spawned])
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => !b.id.startsWith(`${batchId}-`)))
    }, 2000)
  }

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setStatusIdx((prev) => (prev + 1) % statusLines.length)
        }
      }}
      title="Click to stir cave spores"
      className="cave-alcove-window relative flex flex-col justify-between bg-[#0B0F0C] border border-[#223026] hover:border-[#1DB954]/45 rounded-xl overflow-hidden cursor-pointer select-none transition-colors"
    >
      <svg
        viewBox="0 0 64 46"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        shapeRendering="crispEdges"
      >
        {renderPixels(CAVE_WALL_PIXELS)}
        {renderPixels(TOP_RIM_MOSS)}

        <g
          className="animate-vine-sway"
          style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
        >
          {renderPixels(SWAY_VINE_LEFT)}
        </g>

        <g
          className="animate-vine-sway-slow"
          style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
        >
          {renderPixels(SWAY_VINE_MID_LEFT)}
        </g>

        <g
          className="animate-vine-sway"
          style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
        >
          {renderPixels(SWAY_VINE_MID_RIGHT)}
        </g>

        <g
          className="animate-vine-sway-slow"
          style={{ transformBox: 'fill-box', transformOrigin: 'top center' }}
        >
          {renderPixels(SWAY_VINE_RIGHT)}
        </g>

        {renderPixels(FLOOR_AND_FLORA_PIXELS)}
        {renderPixels(LANTERN_PIXELS)}

        <g className="animate-spirit-bob">{renderPixels(SPIRIT_PIXELS)}</g>
      </svg>

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <span
          className="absolute w-[2px] h-[2px] bg-[#1DB954] animate-spore-float"
          style={{ left: '24%', top: '48%', animationDelay: '0s', animationDuration: '4.6s' }}
        />
        <span
          className="absolute w-[3px] h-[3px] bg-[#1DB954] animate-spore-float"
          style={{ left: '52%', top: '38%', animationDelay: '1.5s', animationDuration: '5.4s' }}
        />
        <span
          className="absolute w-[2px] h-[2px] bg-[#1DB954] animate-spore-float"
          style={{ left: '72%', top: '52%', animationDelay: '2.9s', animationDuration: '4.8s' }}
        />
        <span
          className="absolute w-[2px] h-[2px] bg-[#1DB954] animate-spore-float"
          style={{ left: '36%', top: '34%', animationDelay: '3.8s', animationDuration: '5.8s' }}
        />

        {bursts.map((b) => (
          <span
            key={b.id}
            className="absolute bg-[#1DB954] animate-spore-burst"
            style={{
              left: b.left,
              top: b.top,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: b.delay,
              '--tx': b.tx,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mt-auto">
        <div
          title={statusLines[statusIdx]}
          className="px-2.5 pb-1 text-[9px] font-mono text-[#8F9E94] tracking-wider uppercase truncate"
        >
          {statusLines[statusIdx]}
        </div>
        <div className="bg-[#0B0F0C]/95 border-t border-[#1D2820] px-2.5 py-1.5 flex items-center justify-between gap-2 font-mono text-[10px]">
          <div className="flex items-center gap-1.5 text-[#EAEFEA] min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-dot-pulse shrink-0" />
            <span
              title={workspaceLabel}
              className="tracking-wider font-semibold truncate max-w-[135px]"
            >
              {workspaceLabel}
            </span>
          </div>
          <span className="text-[#1DB954] font-medium shrink-0">
            {onlineCount} online
          </span>
        </div>
      </div>
    </div>
  )
}
