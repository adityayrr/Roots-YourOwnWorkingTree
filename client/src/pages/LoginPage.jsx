import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import VineDecoration from '../components/VineDecoration'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!email.trim() || !password) {
      setError('Please provide both email and password')
      return
    }
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/workspaces')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Invalid credentials. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail) => {
    setEmail(demoEmail)
    setPassword('Demo@123')
    setError('')
    setLoading(true)
    try {
      await login(demoEmail, 'Demo@123')
      navigate('/workspaces')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to authenticate demo user.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-textPrimary flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-surface border border-border rounded-xl p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-3 overflow-hidden opacity-50">
          <VineDecoration />
        </div>

        <div className="text-center mt-2 mb-6">
          <Link to="/" className="inline-block group">
            <h1 className="font-brand text-3xl font-bold tracking-widest text-accent group-hover:text-accentHover transition">
              ROOTS
            </h1>
          </Link>
          <div className="flex items-center justify-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <p className="font-mono text-xs text-textSecondary uppercase tracking-wider">
              Cavern Terminal Login
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded bg-priorityHigh/10 border border-priorityHigh/40 text-priorityHigh text-xs font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
                className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-mono text-textSecondary uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-[11px] font-mono text-textSecondary hover:text-accent transition"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accentHover disabled:opacity-50 text-canvas font-mono font-bold text-xs py-2.5 rounded transition flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-border">
          <div className="text-center mb-3">
            <span className="text-[10px] uppercase font-mono tracking-wider text-textSecondary px-2 py-0.5 rounded bg-surfaceLight border border-border">
              Quick Demo Login
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('owner@roots.dev')}
              className="py-1.5 px-2 rounded bg-surfaceLight border border-border hover:border-accent text-[11px] font-mono text-textPrimary hover:text-accent transition text-center"
            >
              Owner
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('manager@roots.dev')}
              className="py-1.5 px-2 rounded bg-surfaceLight border border-border hover:border-accent text-[11px] font-mono text-textPrimary hover:text-accent transition text-center"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('member@roots.dev')}
              className="py-1.5 px-2 rounded bg-surfaceLight border border-border hover:border-accent text-[11px] font-mono text-textPrimary hover:text-accent transition text-center"
            >
              Member
            </button>
          </div>
        </div>

        <div className="mt-6 text-center font-mono text-xs text-textSecondary">
          Need an account?{' '}
          <Link to="/register" className="text-accent hover:underline">
            Register workspace
          </Link>
        </div>
      </div>
    </div>
  )
}
