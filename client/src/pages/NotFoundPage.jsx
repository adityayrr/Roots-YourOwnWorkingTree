import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import VineDecoration from '../components/VineDecoration'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas text-textPrimary flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md h-3 overflow-hidden opacity-50 mb-6">
        <VineDecoration />
      </div>

      <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center text-accent mb-6">
        <Compass className="w-8 h-8" />
      </div>

      <h1 className="font-brand text-7xl font-bold tracking-widest text-accent mb-2">
        404
      </h1>

      <h2 className="font-brand text-xl text-textPrimary mb-3 tracking-wide">
        LOST IN THE CAVERN
      </h2>

      <p className="font-mono text-xs text-textSecondary max-w-xs mb-8 leading-relaxed">
        The chamber or cavern tunnel you are trying to reach does not exist or has
        been archived deep underground.
      </p>

      <Link
        to="/dashboard"
        className="bg-accent hover:bg-accentHover text-canvas font-mono font-bold text-xs px-5 py-2.5 rounded transition flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  )
}
