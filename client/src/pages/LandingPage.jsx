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
import VineDecoration from '../components/VineDecoration'
import Terrarium from '../components/Terrarium'

export default function LandingPage() {
  const features = [
    {
      title: 'Dynamic Kanban & List Boards',
      description:
        'Manage sprints, tasks, and backlogs across To Do, In Progress, Review, and Done columns with drag-and-drop and instant focus toggles.',
      icon: FolderKanban,
    },
    {
      title: 'Role-Based Team Cave',
      description:
        'Granular permissions for Owners, Managers, and Members. Invite collaborators with unique 6-character moss codes.',
      icon: Users,
    },
    {
      title: 'Milestones & Segmented XP',
      description:
        'Track project completion with Minecraft-inspired segmented XP progress bars and interactive release timelines.',
      icon: Flag,
    },
    {
      title: 'Synchronized Activity Logs',
      description:
        'Audit every change, comment, assignment, and status update across your workspace with real-time notifications.',
      icon: Activity,
    },
  ]

  return (
    <div className="min-h-screen bg-canvas text-textPrimary flex flex-col justify-between selection:bg-accent selection:text-canvas">
      <div className="w-full h-4 overflow-hidden opacity-60">
        <VineDecoration />
      </div>

      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-brand text-3xl tracking-widest text-accent font-bold">
            ROOTS
          </span>
          <span className="text-xs font-mono text-textSecondary uppercase tracking-wider px-2 py-0.5 rounded bg-surface border border-border">
            Workspace
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs">
          <Link
            to="/login"
            className="text-textSecondary hover:text-textPrimary px-3 py-1.5 transition"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="bg-accent hover:bg-accentHover text-canvas font-bold px-4 py-2 rounded transition flex items-center gap-1.5 shadow-sm"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 flex-1 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-xs font-mono text-textSecondary mb-6">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span>Matte Overgrown Cave Workspace v1.0</span>
        </div>

        <h1 className="font-brand text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-textPrimary max-w-4xl leading-tight mb-6">
          DEEP UNDERGROUND <br />
          <span className="text-accent">PROJECT COLLABORATION</span>
        </h1>

        <p className="font-mono text-sm sm:text-base text-textSecondary max-w-2xl mb-8 leading-relaxed">
          ROOTS is a calm, focused, matte dark project management platform
          crafted for teams who build without neon noise, distraction, or clutter.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16 font-mono text-xs">
          <Link
            to="/register"
            className="w-full sm:w-auto bg-accent hover:bg-accentHover text-canvas font-bold px-6 py-3 rounded transition flex items-center justify-center gap-2"
          >
            <span>Create Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto bg-surface hover:bg-surfaceLight border border-border text-textPrimary px-6 py-3 rounded transition flex items-center justify-center gap-2"
          >
            <span>Launch Demo Account</span>
            <Zap className="w-4 h-4 text-accent" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full text-left">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <div
                key={i}
                className="p-5 rounded-lg bg-surface border border-border hover:border-accent/40 transition group"
              >
                <div className="w-9 h-9 rounded bg-surfaceLight border border-border flex items-center justify-center text-accent mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-brand text-lg text-textPrimary mb-2 tracking-wide">
                  {f.title}
                </h2>
                <p className="font-mono text-xs text-textSecondary leading-relaxed">
                  {f.description}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-16 w-full max-w-md mx-auto">
          <Terrarium memberCount={3} />
        </div>
      </main>

      <footer className="border-t border-border py-6 px-6 text-center font-mono text-xs text-textSecondary">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-accent" />
          <span>ROOTS — Full-Stack Project Collaboration Platform</span>
        </div>
      </footer>
    </div>
  )
}
