import React from 'react'
import { useTranslation } from 'react-i18next'
import {
  ShieldAlert,
  SearchCode,
  Smartphone,
  Gamepad2,
  BookOpen,
  Users,
  Award,
  ArrowRight,
  PhoneCall,
  Sparkles,
  Puzzle,
} from 'lucide-react'
import DosAndDontsCard from '../components/DosAndDontsCard'

const GOLDEN_DOS = [
  {
    en: 'Always open your official bank, UPI, or government app directly instead of clicking message links.',
    hi: 'संदेश में आए लिंक पर क्लिक करने के बजाय हमेशा सीधे आधिकारिक बैंक, UPI या सरकारी ऐप खोलें।',
  },
  {
    en: 'Verify emergency money requests from friends or relatives by calling their saved phone number first.',
    hi: 'किसी मित्र या रिश्तेदार से अचानक पैसे की मांग आने पर पहले उनके पुराने सेव नंबर पर कॉल करके पुष्टि करें।',
  },
  {
    en: 'Call 1930 immediately within the first hour if money is debited fraudulently and report at cybercrime.gov.in.',
    hi: 'धोखाधड़ी से पैसे कटने पर पहले ही घंटे में तुरंत 1930 पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।',
  },
]

const GOLDEN_DONTS = [
  {
    en: 'NEVER enter your UPI PIN, scan a QR code, or approve a collect request to RECEIVE money or cashback.',
    hi: 'पैसे, रिफंड या कैशबैक प्राप्त करने के लिए कभी भी UPI PIN न डालें, QR कोड स्कैन न करें और कलेक्ट रिक्वेस्ट स्वीकार न करें।',
  },
  {
    en: 'NEVER share OTPs, CVVs, passwords, or install AnyDesk/TeamViewer for KYC or customer support.',
    hi: 'KYC या कस्टमर सपोर्ट के नाम पर कभी भी OTP, CVV, पासवर्ड न बताएं और न AnyDesk/TeamViewer इंस्टॉल करें।',
  },
  {
    en: 'NEVER pay registration fees, laptop deposits, or stay on video calls under fake "Digital Arrest" threats.',
    hi: 'नौकरी के लिए रजिस्ट्रेशन/लैपटॉप फीस न भरें और न ही नकली "डिजिटल अरेस्ट" वीडियो कॉल के दबाव में आएं।',
  },
]

export default function Dashboard({ progress, onNavigate, onOpenExtension }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const stats = [
    {
      label: t('dashboard.safetyScore'),
      value: `${progress?.cyber_safety_score ?? 15}/100`,
      accent: 'text-emerald-400',
    },
    {
      label: t('dashboard.xpProgress'),
      value: `${progress?.user?.xp ?? 0} XP (Lv ${progress?.user?.level ?? 1})`,
      accent: 'text-cyan-400',
    },
    {
      label: t('dashboard.scenariosMastered'),
      value: `${progress?.scenarios_mastered ?? 0}/${progress?.total_scenarios ?? 10}`,
      accent: 'text-amber-400',
    },
    {
      label: t('dashboard.modulesCompleted'),
      value: `${progress?.modules_completed ?? 0}/${progress?.total_modules ?? 4}`,
      accent: 'text-violet-400',
    },
  ]

  const modules = [
    {
      id: 'detector',
      icon: SearchCode,
      title: t('dashboard.modDetectorTitle'),
      desc: t('dashboard.modDetectorDesc'),
      color: 'from-cyan-500/20 to-sky-500/5 border-cyan-500/30',
      iconColor: 'text-cyan-400',
    },
    {
      id: 'simulator',
      icon: Gamepad2,
      title: t('dashboard.modSimTitle'),
      desc: t('dashboard.modSimDesc'),
      color: 'from-amber-500/20 to-orange-500/5 border-amber-500/30',
      iconColor: 'text-amber-400',
    },
    {
      id: 'learning',
      icon: BookOpen,
      title: t('dashboard.modLearnTitle'),
      desc: t('dashboard.modLearnDesc'),
      color: 'from-emerald-500/20 to-teal-500/5 border-emerald-500/30',
      iconColor: 'text-emerald-400',
    },
    {
      id: 'community',
      icon: Users,
      title: t('dashboard.modCommTitle'),
      desc: t('dashboard.modCommDesc'),
      color: 'from-violet-500/20 to-indigo-500/5 border-violet-500/30',
      iconColor: 'text-violet-400',
    },
  ]

  const badges = progress?.badges || []

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#0c162b] to-slate-950 border border-slate-800 p-6 sm:p-10 shadow-2xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('team')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {t('dashboard.heroTitle')}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t('dashboard.heroDesc')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('virtual')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              <Smartphone className="h-4 w-4" />
              <span>{t('nav.virtual')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('detector')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition cursor-pointer"
            >
              <SearchCode className="h-4 w-4 text-cyan-400" />
              <span>{t('dashboard.startDetector')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 transition cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4 text-amber-400" />
              <span>{t('dashboard.startSimulator')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenExtension}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-sm border border-emerald-500/40 transition cursor-pointer"
            >
              <Puzzle className="h-4 w-4" />
              <span>{t('status.addExtension')}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 flex flex-col justify-between"
          >
            <span className="text-xs font-medium text-slate-400">{item.label}</span>
            <span className={`text-2xl font-bold mt-2 ${item.accent}`}>{item.value}</span>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100">{t('dashboard.quickModules')}</h2>

        <button
          type="button"
          onClick={() => onNavigate('virtual')}
          className="w-full text-left rounded-2xl bg-gradient-to-r from-cyan-500/20 via-sky-500/10 to-emerald-500/15 border border-cyan-400/40 p-6 hover:scale-[1.005] transition cursor-pointer group flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/40 shrink-0">
              <Smartphone className="h-6 w-6 text-cyan-400" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                {t('virtual.badge')}
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">{t('virtual.title')}</h3>
              <p className="text-sm text-slate-300 mt-1">{t('virtual.subtitle')}</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-cyan-300 group-hover:translate-x-1 transition" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map(({ id, icon: Icon, title, desc, color, iconColor }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`text-left rounded-2xl bg-gradient-to-br ${color} border p-6 hover:scale-[1.01] transition cursor-pointer group`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                  <Icon className={`h-6 w-6 ${iconColor}`} />
                </div>
                <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Golden What To Do / What NOT To Do */}
      <section className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
        <DosAndDontsCard
          title={t('guidance.goldenTitle')}
          dos={GOLDEN_DOS}
          donts={GOLDEN_DONTS}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="h-5 w-5 text-amber-400" />
            <h3 className="font-bold text-white">{t('dashboard.badgesTitle')}</h3>
          </div>
          {badges.length === 0 ? (
            <p className="text-sm text-slate-400">{t('dashboard.noBadges')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map((b) => (
                <div
                  key={b.badge_id}
                  className="rounded-xl bg-slate-950/80 border border-amber-500/30 p-3.5 flex items-start gap-3"
                >
                  <Award className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-amber-200">
                      {isHi ? b.title_hi : b.title_en}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {isHi ? b.description_hi : b.description_en}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-rose-950/25 border border-rose-500/30 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
            <p className="text-sm text-rose-100 leading-relaxed">{t('dashboard.emergencyBanner')}</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
            <PhoneCall className="h-4 w-4 shrink-0" />
            <span>Helpline: 1930 • cybercrime.gov.in</span>
          </div>
        </div>
      </section>
    </div>
  )
}
