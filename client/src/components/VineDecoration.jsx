export default function VineDecoration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 30"
      className={`w-full ${className}`}
      preserveAspectRatio="none"
    >
      <path d="M0,0 Q10,15 20,8 Q30,0 40,12 Q50,20 60,6 Q70,0 80,10 Q90,18 100,4 Q110,0 120,14 Q130,22 140,8 Q150,0 160,10 Q170,16 180,6 Q190,0 200,10" fill="none" stroke="#1F3B28" strokeWidth="2" />
      <path d="M0,2 Q15,18 25,10 Q35,2 45,14 Q55,22 65,8 Q75,2 85,12 Q95,20 105,6 Q115,2 125,16 Q135,24 145,10 Q155,2 165,12 Q175,18 185,8 Q195,2 200,12" fill="none" stroke="#2D5238" strokeWidth="1.5" />
      <circle cx="20" cy="8" r="1.5" fill="#2D5238" />
      <circle cx="60" cy="6" r="1" fill="#1F3B28" />
      <circle cx="100" cy="4" r="1.5" fill="#2D5238" />
      <circle cx="140" cy="8" r="1" fill="#1F3B28" />
      <circle cx="180" cy="6" r="1.5" fill="#2D5238" />
      <rect x="38" y="12" width="3" height="4" fill="#1F3B28" rx="0.5" />
      <rect x="78" y="10" width="2" height="5" fill="#2D5238" rx="0.5" />
      <rect x="118" y="14" width="3" height="3" fill="#1F3B28" rx="0.5" />
      <rect x="158" y="10" width="2" height="4" fill="#2D5238" rx="0.5" />
    </svg>
  )
}
