import { Link } from 'react-router-dom'
import {
  FolderKanban,
  Users,
  Flag,
  Activity,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import CaveVinesOverlay from '../components/pixel/CaveVinesOverlay'
import MossTerrarium from '../components/pixel/MossTerrarium'
import PixelAvatar from '../components/pixel/PixelAvatar'
import XpProgressBar from '../components/pixel/XpProgressBar'

export default function LandingPage() {
  const features = [
    {
      title: 'DYNAMIC KANBAN & LIST BOARDS',
      description:
        'Manage sprints, tasks, and backlogs across To Do, In Progress, Review, and Done columns with drag-and-drop and instant focus toggles.',
      icon: FolderKanban,
    },
    {
      title: 'ROLE-BASED TEAM CAVE',
      description:
        'Granular permissions for Owners, Managers, and Members. Invite collaborators with unique 6-character moss codes.',
      icon: Users,
    },
    {
      title: 'MILESTONES & SEGMENTED XP',
      description:
        'Track project completion with Minecraft-inspired segmented XP progress bars and interactive release timelines.',
      icon: Flag,
    },
    {
      title: 'SYNCHRONIZED ACTIVITY LOGS',
      description:
        'Audit every change, comment, assignment, and status update across your workspace with real-time notifications.',
      icon: Activity,
    },
  ]

  return (
    <div className="min-h-screen text-[#EAEFEA] flex flex-col justify-between selection:bg-[#1DB954] selection:text-[#0A0D0B] relative">
      <CaveVinesOverlay variant="auth" />

      <header className="relative z-10 max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-brand font-extrabold text-2xl sm:text-3xl tracking-[0.22em] text-[#1DB954]">
            · ROOTS ·
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono text-[#8F9E94] uppercase tracking-wider px-2 py-0.5 rounded bg-[#161B18] border border-[#242E28]">
            Overgrown Cave OS
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <Link
            to="/login"
            className="text-[#8F9E94] hover:text-[#EAEFEA] px-3 py-1.5 rounded-lg border border-transparent hover:border-[#242E28] transition"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold px-4 py-2 rounded-lg transition flex items-center gap-1.5"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10 flex-1 flex flex-col items-center justify-center text-center">
        <div className="mb-5">
          <MossTerrarium variant="emblem" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121614] border border-[#242E28] text-[11px] font-mono text-[#8F9E94] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#1DB954] animate-dot-pulse" />
          <span>MATTE OVERGROWN CAVE WORKSPACE</span>
        </div>

        <h1 className="font-brand font-extrabold text-4xl sm:text-6xl md:text-7xl tracking-wider text-[#EAEFEA] max-w-4xl leading-tight mb-6 uppercase">
          DEEP UNDERGROUND <br />
          <span className="text-[#1DB954]">PROJECT COLLABORATION</span>
        </h1>

        <p className="font-mono text-xs sm:text-sm text-[#8F9E94] max-w-2xl mb-8 leading-relaxed">
          ROOTS is a calm, matte dark project management platform crafted with
          dot-matrix typography, segmented XP tracking, and zero neon noise.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-12 font-mono text-xs">
          <Link
            to="/register"
            className="w-full sm:w-auto bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] font-bold px-6 py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <span>Create Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto bg-[#121614] hover:bg-[#161B18] border border-[#242E28] hover:border-[#1DB954]/45 text-[#EAEFEA] px-6 py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 text-[#1DB954]" />
            <span>Launch Demo Account</span>
          </Link>
        </div>

        <div className="w-full max-w-2xl mb-12 p-4 rounded-xl bg-[#121614] border border-[#1DB954]/35 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <PixelAvatar seed="aarav" role="owner" size={32} showOnlineDot={true} />
              <PixelAvatar seed="priya" role="manager" size={32} showOnlineDot={true} />
              <PixelAvatar seed="rohan" role="member" size={32} showOnlineDot={true} />
            </div>
            <div className="text-left">
              <div className="font-brand font-bold text-sm text-[#EAEFEA] uppercase tracking-wider">
                CAVERN STUDIO · MOSS-492
              </div>
              <div className="font-mono text-[11px] text-[#8F9E94]">
                Owner, Manager & Member active
              </div>
            </div>
          </div>
          <XpProgressBar percentage={68} inline={true} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full text-left">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <div
                key={i}
                className="p-5 rounded-xl bg-[#161B18] border border-[#242E28] hover:-translate-y-0.5 hover:border-[#1DB954]/45 transition-all duration-150 group"
              >
                <div className="w-9 h-9 rounded-lg bg-[#121614] border border-[#242E28] flex items-center justify-center text-[#1DB954] mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-brand font-bold text-lg text-[#EAEFEA] mb-2 tracking-wide">
                  {f.title}
                </h2>
                <p className="font-mono text-xs text-[#8F9E94] leading-relaxed">
                  {f.description}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-12 w-full max-w-xs mx-auto">
          <MossTerrarium variant="sidebar" onlineCount={3} />
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#222B25] bg-[#111513]/80 py-5 px-6 text-center font-mono text-xs text-[#8F9E94]">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1DB954]" />
          <span>ROOTS — Full-Stack Project Collaboration Platform</span>
        </div>
      </footer>
    </div>
  )
}
