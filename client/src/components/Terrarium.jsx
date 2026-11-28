export default function Terrarium({ memberCount = 0 }) {
  return (
    <div className="flex items-center gap-3 p-3 bg-surfaceLight rounded-lg border border-border">
      <svg width="40" height="44" viewBox="0 0 40 44">
        <rect x="4" y="0" width="32" height="4" fill="#8F9E94" rx="1" />
        <rect x="2" y="4" width="36" height="2" fill="#6B7E72" />
        <rect x="2" y="4" width="36" height="36" fill="none" stroke="#6B7E72" strokeWidth="2" rx="2" />
        <rect x="4" y="6" width="32" height="32" fill="#0A0D0B" rx="1" />
        <rect x="6" y="30" width="28" height="8" fill="#1B231E" rx="1" />
        <rect x="8" y="28" width="6" height="4" fill="#2D5238" />
        <rect x="16" y="26" width="4" height="6" fill="#1F3B28" />
        <rect x="22" y="28" width="8" height="4" fill="#2D5238" />
        <rect x="10" y="26" width="4" height="2" fill="#1DB954" />
        <rect x="18" y="24" width="2" height="2" fill="#1DB954" />
        <rect x="26" y="26" width="4" height="2" fill="#1DB954" />
        <rect x="14" y="24" width="2" height="4" fill="#1F3B28" />
        <rect x="24" y="22" width="2" height="6" fill="#2D5238" />
        <circle cx="15" cy="23" r="1" fill="#1DB954" />
        <circle cx="25" cy="21" r="1" fill="#1DB954" />
      </svg>
      <div>
        <div className="text-xs text-textSecondary">Online</div>
        <div className="text-sm text-accent font-medium">{memberCount} member{memberCount !== 1 ? 's' : ''}</div>
      </div>
    </div>
  )
}
