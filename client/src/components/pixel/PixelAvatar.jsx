const SKIN_TONES = [
  ['#D6A57C', '#B6835B'],
  ['#C68B59', '#9F6A3F'],
  ['#A76F48', '#835130'],
  ['#E2BC9B', '#BF9674'],
  ['#8D593A', '#6A4027'],
]

const HAIR_COLORS = ['#19171A', '#2D211B', '#3E2E23', '#1E2D24', '#4B392B']

const SHIRT_COLORS = [
  ['#1E3826', '#1DB954'],
  ['#2C5237', '#3D6E4B'],
  ['#242E28', '#5C6B63'],
  ['#3B2D28', '#A85A4A'],
  ['#383324', '#9E8242'],
]

function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function getCharacterPixels(seed, role) {
  const r = (role || '').toLowerCase()
  const s = (seed || '').toLowerCase()

  const resolvedRole =
    r === 'owner' || s === 'aarav' || s === 'owner'
      ? 'owner'
      : r === 'manager' || s === 'priya' || s === 'manager'
      ? 'manager'
      : r === 'member' || s === 'rohan' || s === 'member'
      ? 'member'
      : 'custom'

  if (resolvedRole === 'owner') {
    return [
      [3, 0, 1, 2, '#D4B86A'],
      [5, 0, 2, 2, '#D4B86A'],
      [8, 0, 1, 2, '#D4B86A'],
      [3, 1, 6, 1, '#9E8242'],
      [5, 1, 2, 1, '#1DB954'],
      [3, 2, 6, 2, '#1A1817'],
      [2, 3, 1, 3, '#1A1817'],
      [9, 3, 1, 3, '#1A1817'],
      [3, 4, 6, 4, '#C68B59'],
      [3, 7, 1, 1, '#9F6A3F'],
      [8, 7, 1, 1, '#9F6A3F'],
      [4, 5, 1, 1, '#0A0D0B'],
      [7, 5, 1, 1, '#0A0D0B'],
      [5, 7, 2, 1, '#8A5636'],
      [4, 8, 4, 1, '#B57B4C'],
      [2, 9, 8, 3, '#1E3826'],
      [4, 9, 4, 1, '#1DB954'],
      [5, 10, 2, 2, '#142419'],
    ]
  }

  if (resolvedRole === 'manager') {
    return [
      [3, 1, 6, 2, '#19171A'],
      [2, 2, 8, 2, '#19171A'],
      [4, 1, 3, 1, '#2D2A30'],
      [2, 4, 1, 5, '#19171A'],
      [9, 4, 1, 5, '#19171A'],
      [3, 4, 6, 4, '#B57A4E'],
      [3, 5, 2, 2, '#8F9E94'],
      [7, 5, 2, 2, '#8F9E94'],
      [5, 5, 2, 1, '#8F9E94'],
      [4, 5, 1, 1, '#0A0D0B'],
      [7, 5, 1, 1, '#0A0D0B'],
      [3, 5, 1, 1, '#EAEFEA'],
      [7, 5, 1, 1, '#EAEFEA'],
      [5, 7, 2, 1, '#8D5836'],
      [4, 8, 4, 1, '#9E6841'],
      [2, 9, 8, 3, '#2C5237'],
      [4, 9, 4, 1, '#3D6E4B'],
      [5, 10, 2, 2, '#1E3826'],
    ]
  }

  if (resolvedRole === 'member') {
    return [
      [3, 1, 6, 2, '#242E28'],
      [2, 2, 8, 1, '#242E28'],
      [2, 3, 8, 1, '#1DB954'],
      [2, 4, 1, 2, '#1F1B18'],
      [9, 4, 1, 2, '#1F1B18'],
      [3, 4, 6, 4, '#D6A57C'],
      [4, 5, 1, 1, '#0A0D0B'],
      [7, 5, 1, 1, '#0A0D0B'],
      [5, 7, 2, 1, '#A5714E'],
      [4, 8, 4, 1, '#BD8B65'],
      [2, 9, 8, 3, '#2D3831'],
      [4, 9, 4, 1, '#5C6B63'],
      [5, 10, 2, 2, '#18201B'],
    ]
  }

  const hash = hashString(seed || 'roots')
  const [skin, skinShade] = SKIN_TONES[hash % SKIN_TONES.length]
  const hair = HAIR_COLORS[(hash >> 3) % HAIR_COLORS.length]
  const [shirt, trim] = SHIRT_COLORS[(hash >> 6) % SHIRT_COLORS.length]
  const hairStyle = (hash >> 9) % 3
  const hasHeadband = (hash >> 11) % 3 === 0
  const hasGlasses = !hasHeadband && (hash >> 12) % 4 === 0

  const pixels = [
    [3, 2, 6, 2, hair],
    [2, 3, 1, 3, hair],
    [9, 3, 1, 3, hair],
    [3, 4, 6, 4, skin],
    [3, 7, 1, 1, skinShade],
    [8, 7, 1, 1, skinShade],
    [4, 5, 1, 1, '#0A0D0B'],
    [7, 5, 1, 1, '#0A0D0B'],
    [5, 7, 2, 1, skinShade],
    [4, 8, 4, 1, skinShade],
    [2, 9, 8, 3, shirt],
    [4, 9, 4, 1, trim],
  ]

  if (hairStyle === 0) {
    pixels.push([4, 1, 4, 1, hair])
  } else if (hairStyle === 1) {
    pixels.push([3, 1, 2, 1, hair], [6, 1, 3, 1, hair])
  } else {
    pixels.push([2, 2, 8, 1, hair], [2, 6, 1, 2, hair], [9, 6, 1, 2, hair])
  }

  if (hasHeadband) {
    pixels.push([2, 3, 8, 1, '#1DB954'])
  }

  if (hasGlasses) {
    pixels.push(
      [3, 5, 2, 2, '#8F9E94'],
      [7, 5, 2, 2, '#8F9E94'],
      [5, 5, 2, 1, '#8F9E94'],
      [4, 5, 1, 1, '#0A0D0B'],
      [7, 5, 1, 1, '#0A0D0B']
    )
  }

  return pixels
}

export default function PixelAvatar({
  seed = '',
  role = '',
  size = 36,
  showOnlineDot = false,
  online = false,
  className = '',
}) {
  const isOnline = showOnlineDot || online
  const pixels = getCharacterPixels(seed, role)

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-lg bg-[#161B18] border border-[#242E28] overflow-visible ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        className="rounded-lg w-full h-full"
        shapeRendering="crispEdges"
      >
        <rect width="12" height="12" fill="#121614" />
        {pixels.map(([x, y, w, h, fill], idx) => (
          <rect key={idx} x={x} y={y} width={w} height={h} fill={fill} />
        ))}
      </svg>
      {isOnline && (
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#1DB954] border-2 border-[#111513] rounded-full animate-dot-pulse" />
      )}
    </div>
  )
}
