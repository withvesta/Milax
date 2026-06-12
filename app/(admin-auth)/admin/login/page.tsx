'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!password.trim()) {
      setError('Please enter a password.')
      triggerShake()
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/password')
      if (!res.ok) throw new Error('Failed to verify password.')

      const data = await res.json()
      if (data.password === password) {
        // Set cookie (expiry 7 days)
        document.cookie = `admin_password=${encodeURIComponent(password)}; path=/; max-age=604800; SameSite=Lax`
        // Redirect
        router.push('/admin/dashboard')
        router.refresh()
      } else {
        setError('Access Denied. Incorrect administrator password.')
        triggerShake()
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.')
      triggerShake()
    } finally {
      setLoading(false)
    }
  }

  const triggerShake = () => {
    setShake(true)
    setTimeout(() => setShake(false), 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#113045] via-[#1B4F72] to-[#2C3E50] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-6px); }
          20%, 40%, 60%, 80% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}} />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <span className="text-2xl font-black tracking-wider text-white uppercase block">
          Milax <span className="text-[#F39C12]">Admin Gateway</span>
        </span>
        <p className="mt-2 text-sm text-gray-300">
          Enter the secure passcode to access the control panel
        </p>
      </div>

      <div className={`mt-8 sm:mx-auto sm:w-full sm:max-w-md transition-all duration-300 ${shake ? 'animate-shake' : ''}`}>
        <div className="bg-white/10 backdrop-blur-md border border-white/20 py-8 px-4 shadow-2xl rounded-3xl sm:px-10">
          {/* Lock Icon Header */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#F39C12]/20 text-[#F39C12] rounded-2xl flex items-center justify-center border border-[#F39C12]/40 shadow-inner">
              <Lock className="w-8 h-8" />
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                Administrator Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-white/5 border border-white/10 text-white rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#F39C12] focus:border-transparent text-sm transition-all"
                  placeholder="••••••••"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#F39C12] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/20 border border-red-500/40 rounded-xl text-xs font-semibold text-red-200">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-[#F39C12] hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#F39C12] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Verify & Enter Control Panel'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
