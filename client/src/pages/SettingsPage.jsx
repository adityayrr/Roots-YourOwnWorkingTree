import { useState, useEffect } from 'react'
import { User, Lock, Save, RefreshCw, Loader2, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useOvergrowth } from '../context/OvergrowthContext'
import api from '../services/api'
import PixelAvatar from '../components/pixel/PixelAvatar'
import { useToast } from '../components/Toast'

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const { showToast } = useToast()

  useOvergrowth(4)

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarSeed, setAvatarSeed] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setBio(user.bio || '')
      setAvatarSeed(user.avatarSeed || '')
    }
  }, [user])

  const randomizeSeed = () => {
    const randomHex = Math.random().toString(36).substring(2, 10)
    setAvatarSeed(randomHex)
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error')
      return
    }
    setSavingProfile(true)
    try {
      const res = await api.put('/auth/profile', {
        name,
        bio,
        avatarSeed,
      })
      setUser(res.data)
      showToast('Profile updated successfully')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!currentPassword) {
      showToast('Current password is required', 'error')
      return
    }
    if (!newPassword || newPassword.length < 6) {
      showToast('New password must be at least 6 characters', 'error')
      return
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error')
      return
    }

    setSavingPassword(true)
    try {
      await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      })
      showToast('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to change password', 'error')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-4 border-b border-[#242E28]">
        <h1 className="font-brand font-bold text-3xl tracking-wider uppercase text-[#EAEFEA]">
          ACCOUNT SETTINGS
        </h1>
        <p className="font-mono text-xs text-[#8F9E94] mt-1">
          Manage your subterranean profile and authentication credentials
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#121614] border border-[#242E28] space-y-5">
          <div className="flex items-center gap-2 border-b border-[#242E28] pb-3">
            <User className="w-4 h-4 text-[#1DB954]" />
            <h2 className="font-brand font-bold text-base text-[#EAEFEA] tracking-wide uppercase">
              MINER PROFILE
            </h2>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-2">
                Pixel-Art Avatar Seed
              </label>
              <div className="flex items-center gap-4 p-3 rounded-xl bg-[#161B18] border border-[#242E28]">
                <PixelAvatar
                  seed={avatarSeed || 'miner'}
                  size={52}
                  showOnlineDot={true}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-[#8F9E94] mb-1.5">
                    Deterministic seed:
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={avatarSeed}
                      onChange={(e) => setAvatarSeed(e.target.value)}
                      placeholder="seed"
                      className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-2.5 py-1.5 text-xs text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={randomizeSeed}
                      className="px-2.5 py-1.5 rounded-lg bg-[#0C100E] border border-[#26322B] hover:border-[#1DB954] text-[#1DB954] transition shrink-0"
                      title="Randomize"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Email (Read Only)
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full bg-[#0C100E]/60 border border-[#242E28] rounded-lg px-3 py-2 text-[#8F9E94] cursor-not-allowed opacity-75"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Bio / Title
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Brief role or bio in the cavern..."
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full bg-[#1DB954] hover:bg-[#1ED760] disabled:opacity-50 text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2"
            >
              {savingProfile ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </form>
        </div>

        <div className="p-6 rounded-xl bg-[#121614] border border-[#242E28] space-y-5">
          <div className="flex items-center gap-2 border-b border-[#242E28] pb-3">
            <Lock className="w-4 h-4 text-[#1DB954]" />
            <h2 className="font-brand font-bold text-base text-[#EAEFEA] tracking-wide uppercase">
              SECURITY & PASSWORD
            </h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 font-mono text-xs">
            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8F9E94] uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                required
                className="w-full bg-[#0C100E] border border-[#26322B] rounded-lg px-3 py-2 text-[#EAEFEA] focus:border-[#1DB954] focus:outline-none transition"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="w-full bg-[#161B18] hover:bg-[#1DB954] border border-[#242E28] hover:border-[#1DB954] text-[#1DB954] hover:text-[#0A0D0B] font-mono font-bold text-xs py-2.5 rounded-lg transition flex items-center justify-center gap-2"
              >
                {savingPassword ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <Shield className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
