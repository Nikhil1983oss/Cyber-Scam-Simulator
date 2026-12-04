import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, ShieldCheck } from 'lucide-react'
import { api, setStoredToken } from '../services/api'

export default function AuthModal({ open, onClose, onAuthSuccess, backendOnline = false }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!backendOnline) {
      if (!name.trim()) {
        setError(isHi ? 'कृपया अपना नाम दर्ज करें।' : 'Please enter your display name.')
        return
      }
      const updated = api.setLocalProfile(name)
      onAuthSuccess(updated.user)
      onClose()
      return
    }
    setLoading(true)
    try {
      const payload =
        mode === 'register'
          ? { name, email, password, language: i18n.language === 'hi' ? 'hi' : 'en' }
          : { email, password }
      const data = mode === 'register' ? await api.register(payload) : await api.login(payload)
      setStoredToken(data.access_token)
      onAuthSuccess(data.user)
      onClose()
    } catch (err) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              {!backendOnline
                ? isHi
                  ? 'लोकल लर्नर प्रोफ़ाइल सेट करें'
                  : 'Set Local Learner Profile'
                : mode === 'login'
                  ? t('auth.loginTitle')
                  : t('auth.registerTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!backendOnline ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/30 p-3 text-xs text-cyan-100 leading-relaxed">
              {isHi
                ? 'आप लोकल सेफ्टी मोड में हैं — आपका XP, स्कोर और बैज इसी ब्राउज़र में सुरक्षित रहेंगे।'
                : 'Running in Local Safety Mode — your XP, safety score, and unlocked badges are saved directly in this browser.'}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                {t('auth.name')}
              </label>
              <input
                type="text"
                required
                placeholder={isHi ? 'जैसे: निखिल शर्मा' : 'e.g. Nikhil Sharma'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {error && (
              <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              {isHi ? 'प्रोफ़ाइल सेव करें' : 'Save Local Profile'}
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    {t('auth.name')}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t('auth.email')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t('auth.password')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {error && (
                <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer disabled:opacity-60"
              >
                {loading ? '...' : mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                setError('')
                setMode(mode === 'login' ? 'register' : 'login')
              }}
              className="mt-4 w-full text-center text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              {mode === 'login' ? t('auth.switchToRegister') : t('auth.switchToLogin')}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
