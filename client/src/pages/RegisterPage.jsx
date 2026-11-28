import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import VineDecoration from '../components/VineDecoration'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const errs = {}
    if (!name.trim()) errs.name = 'Full name is required'
    if (!email.trim()) {
      errs.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please provide a valid email'
    }
    if (!password) {
      errs.password = 'Password is required'
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters'
    }
    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setServerError('')
    setLoading(true)
    try {
      await register(name, email, password)
      navigate('/workspaces')
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Registration failed. Please try again.'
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
          <p className="font-mono text-xs text-textSecondary uppercase tracking-wider mt-2">
            Create New Account
          </p>
        </div>

        {serverError && (
          <div className="mb-4 p-3 rounded bg-priorityHigh/10 border border-priorityHigh/40 text-priorityHigh text-xs font-mono">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>
            {errors.name && (
              <p className="text-[11px] font-mono text-priorityHigh mt-1">
                {errors.name}
              </p>
            )}
          </div>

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
            {errors.email && (
              <p className="text-[11px] font-mono text-priorityHigh mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>
            {errors.password && (
              <p className="text-[11px] font-mono text-priorityHigh mt-1">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-mono text-textSecondary uppercase tracking-wider mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-textSecondary absolute left-3 top-3" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-canvas border border-border rounded pl-9 pr-3 py-2 text-xs font-mono text-textPrimary placeholder-textSecondary/40 focus:border-accent focus:outline-none transition"
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-[11px] font-mono text-priorityHigh mt-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accentHover disabled:opacity-50 text-canvas font-mono font-bold text-xs py-2.5 rounded transition flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center font-mono text-xs text-textSecondary">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}
