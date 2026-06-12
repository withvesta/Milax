'use client'

import { useState } from 'react'
import { Key, ShieldAlert, CheckCircle2, Loader2, Eye, EyeOff } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

export default function ManagersPage() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  
  const [loading, setLoading] = useState(false)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields.')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match.')
      return
    }

    if (newPassword.length < 4) {
      toast.error('Password must be at least 4 characters long.')
      return
    }

    setLoading(true)

    try {
      // 1. Verify current password matches what is on the server
      const verifyRes = await fetch('/api/admin/password')
      if (!verifyRes.ok) throw new Error('Failed to verify current password.')
      
      const verifyData = await verifyRes.json()
      if (verifyData.password !== currentPassword) {
        toast.error('Incorrect current password.')
        setLoading(false)
        return
      }

      // 2. Write new password to server
      const updateRes = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password: newPassword }),
      })

      if (!updateRes.ok) {
        const updateData = await updateRes.json()
        throw new Error(updateData.message || 'Failed to update password.')
      }

      // 3. Update the local cookie so they stay logged in
      document.cookie = `admin_password=${encodeURIComponent(newPassword)}; path=/; max-age=604800; SameSite=Lax`

      toast.success('Admin password updated successfully!')
      
      // Clear fields
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      toast.error(err.message || 'An error occurred while updating the password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 pb-10">
      <Toaster position="top-right" />

      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manager Administration</h1>
        <p className="text-sm text-gray-500 mt-1">Configure security settings and admin access credentials</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-3xl p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
            <div className="w-10 h-10 bg-amber-50 text-[#F39C12] rounded-xl flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 text-base">Change Admin Access Passcode</h2>
              <p className="text-xs text-gray-400">Update the gateway password required to access all admin pages</p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-6">
            {/* Current Password */}
            <div>
              <label className="block text-xs font-bold text-gray-450 uppercase tracking-wider mb-2">
                Current Passcode
              </label>
              <div className="relative rounded-xl shadow-sm max-w-md">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 text-gray-800 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#1B4F72] text-sm"
                  placeholder="Enter current passcode"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#1B4F72]"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-bold text-gray-450 uppercase tracking-wider mb-2">
                New Passcode
              </label>
              <div className="relative rounded-xl shadow-sm max-w-md">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 text-gray-800 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#1B4F72] text-sm"
                  placeholder="Enter new passcode"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#1B4F72]"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-bold text-gray-450 uppercase tracking-wider mb-2">
                Confirm New Passcode
              </label>
              <div className="relative rounded-xl shadow-sm max-w-md">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 text-gray-800 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#1B4F72] text-sm"
                  placeholder="Confirm new passcode"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#1B4F72]"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-900/10 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating Passcode...
                  </>
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Information panel */}
        <div className="space-y-6">
          <div className="bg-[#EAF4FB] border border-[#d2e7f6] rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-[#1B4F72] text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Security Note
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              Updates take effect immediately across all administrative sessions.
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              By updating the password, you will keep your current browser logged in automatically, but other active devices will be prompted to log in with the new password on their next request.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-amber-800 text-sm flex items-center gap-2">
              <ShieldAlert className="w-4.5 h-4.5" /> Access Notice
            </h3>
            <p className="text-xs text-amber-900/80 leading-relaxed">
              Please choose a password that is easy for the management team to remember, but secure enough to prevent unauthorized configuration changes.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
