const TERRARIUM_PIXELS = [
  [8, 1, 8, 1, '#3A463F'],
  [7, 2, 10, 2, '#2B352F'],
  [8, 2, 4, 1, '#4C5B52'],
  [5, 4, 14, 1, '#4E6056'],
  [6, 5, 12, 1, '#242E28'],
  [4, 6, 16, 1, '#4E6056'],
  [3, 7, 1, 18, '#4E6056'],
  [20, 7, 1, 18, '#3B4A42'],
  [4, 25, 16, 1, '#4E6056'],
  [5, 26, 14, 1, '#242E28'],
  [4, 7, 16, 18, '#0C100E'],
  [5, 8, 1, 11, '#5D7267'],
  [6, 7, 2, 1, '#5D7267'],
  [18, 9, 1, 6, '#34433B'],
  [4, 21, 16, 4, '#1B1713'],
  [6, 22, 3, 2, '#27211B'],
  [13, 23, 4, 1, '#27211B'],
  [9, 24, 2, 1, '#242E28'],
  [16, 22, 2, 1, '#242E28'],
  [4, 19, 16, 2, '#142419'],
  [5, 18, 6, 2, '#1E3826'],
  [12, 18, 7, 2, '#1E3826'],
  [6, 17, 4, 2, '#2C5237'],
  [14, 17, 4, 2, '#2C5237'],
  [7, 16, 2, 1, '#3D6E4B'],
  [15, 16, 2, 1, '#3D6E4B'],
  [11, 13, 2, 6, '#2C5237'],
  [9, 14, 2, 1, '#3D6E4B'],
  [13, 13, 2, 1, '#3D6E4B'],
  [10, 11, 1, 2, '#3D6E4B'],
  [13, 10, 1, 2, '#3D6E4B'],
  [11, 10, 2, 1, '#1DB954'],
]

function TerrariumSvg({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 28"
      className={className}
      shapeRendering="crispEdges"
    >
      {TERRARIUM_PIXELS.map(([x, y, w, h, fill], idx) => (
        <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
      <rect
        x="16"
        y="12"
        width="1"
        height="1"
        fill="#1DB954"
        className="animate-spore-float"
      />
      <rect
        x="8"
        y="14"
        width="1"
        height="1"
        fill="#1DB954"
        className="animate-spore-float"
        style={{ animationDelay: '2.2s' }}
      />
    </svg>
  )
}

export default function MossTerrarium({ variant = 'sidebar', onlineCount = 0 }) {
  if (variant === 'emblem') {
    return (
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-[#121614] border border-[#1DB954]/45 p-1.5">
        <TerrariumSvg className="w-14 h-16" />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 p-3 bg-[#161B18] rounded-xl border border-[#242E28]">
      <div className="w-11 h-12 rounded-lg bg-[#0C100E] border border-[#242E28] flex items-center justify-center shrink-0 p-1">
        <TerrariumSvg className="w-9 h-10" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-brand font-bold text-xs tracking-wider text-[#EAEFEA] uppercase truncate">
          TERRARIUM
        </div>
        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#1DB954]/15 border border-[#1DB954]/40 text-[10px] font-mono text-[#1DB954] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1DB954] animate-dot-pulse shrink-0" />
          <span>{onlineCount} online</span>
        </div>
      </div>
    </div>
  )
}
