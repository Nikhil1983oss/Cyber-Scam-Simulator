import React from 'react'
import { useTranslation } from 'react-i18next'
import {
  ShieldCheck,
  SearchCode,
  Smartphone,
  Gamepad2,
  BookOpen,
  Users,
  LayoutDashboard,
  Globe,
  LogIn,
  LogOut,
  Wifi,
  Puzzle,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, key: 'nav.dashboard' },
  { id: 'virtual', icon: Smartphone, key: 'nav.virtual' },
  { id: 'detector', icon: SearchCode, key: 'nav.detector' },
  { id: 'simulator', icon: Gamepad2, key: 'nav.simulator' },
  { id: 'learning', icon: BookOpen, key: 'nav.learning' },
  { id: 'community', icon: Users, key: 'nav.community' },
]

export default function Navbar({
  activeTab,
  onSelectTab,
  backendOnline,
  user,
  onOpenAuth,
  onOpenExtension,
  onSignOut,
}) {
  const { t, i18n } = useTranslation()
  const currentLang = i18n.language === 'hi' ? 'hi' : 'en'

  const toggleLanguage = () => {
    const next = currentLang === 'en' ? 'hi' : 'en'
    i18n.changeLanguage(next)
    localStorage.setItem('cyber_shield_lang', next)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#080d18]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-6 w-6 text-slate-950" />
          </div>
          <div>
            <div className="font-bold text-slate-50 tracking-tight leading-none text-lg">
              {t('brand')}
            </div>
            <div className="text-[11px] text-cyan-300/90 mt-1">{t('tagline')}</div>
          </div>
        </button>

        <nav className="order-3 w-full xl:order-none xl:w-auto flex flex-wrap items-center gap-1 py-1">
          {NAV_ITEMS.map(({ id, icon: Icon, key }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t(key)}</span>
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${
              backendOnline
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-cyan-500/10 text-cyan-200 border-cyan-500/30'
            }`}
          >
            {backendOnline ? <Wifi className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            <span>{backendOnline ? t('status.online') : t('status.offline')}</span>
          </div>

          <button
            type="button"
            onClick={onOpenExtension}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-500/40 cursor-pointer transition"
          >
            <Puzzle className="h-3.5 w-3.5" />
            <span>{t('status.addExtension')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition"
            title="Switch English / Hindi"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>{currentLang === 'en' ? 'EN / हिंदी' : 'हिंदी / EN'}</span>
          </button>

          {user && user.role !== 'guest' ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-right">
                <div className="text-xs font-semibold text-slate-100">{user.name}</div>
                <div className="text-[11px] text-cyan-300">
                  {t('status.level')} {user.level} • {user.xp} XP
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 cursor-pointer"
                title={t('status.signOut')}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t('status.signIn')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
