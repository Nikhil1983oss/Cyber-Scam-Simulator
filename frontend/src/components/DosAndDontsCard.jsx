import React from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Ban } from 'lucide-react'

export default function DosAndDontsCard({ dos = [], donts = [], title }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  if (dos.length === 0 && donts.length === 0) return null

  return (
    <div className="space-y-3">
      {title && <h4 className="text-sm font-bold text-white">{title}</h4>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>{t('guidance.doTitle')}</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-emerald-100">
            {dos.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="text-emerald-400 font-bold mt-0.5">✓</span>
                <span>{isHi ? item.hi : item.en}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
            <Ban className="h-4 w-4 text-rose-400" />
            <span>{t('guidance.dontTitle')}</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-rose-100">
            {donts.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="text-rose-400 font-bold mt-0.5">✕</span>
                <span>{isHi ? item.hi : item.en}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
