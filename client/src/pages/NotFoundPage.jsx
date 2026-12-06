import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen text-[#EAEFEA] flex flex-col items-center justify-center p-6 text-center relative">
      <CaveVinesOverlay variant="auth" />

      <div className="relative z-10 bg-[#121614] border border-[#1DB954]/45 rounded-xl px-8 pt-10 pb-8 max-w-md w-full">
        <div className="-mt-16 mb-4 flex justify-center">
          <MossTerrarium variant="emblem" />
        </div>

        <h1 className="font-brand font-extrabold text-7xl tracking-widest text-[#1DB954] mb-2">
          404
        </h1>

        <h2 className="font-brand font-bold text-xl text-[#EAEFEA] mb-3 tracking-wider uppercase">
          LOST IN THE CAVERN
        </h2>

        <p className="font-mono text-xs text-[#8F9E94] max-w-xs mx-auto mb-8 leading-relaxed">
          The chamber or cavern tunnel you are trying to reach does not exist or has
          been archived deep underground.
        </p>

        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-2 bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-mono font-bold text-xs px-5 py-2.5 rounded-lg transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  )
}
