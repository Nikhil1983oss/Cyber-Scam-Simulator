import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { PhoneCall, ExternalLink, Lock, Copy, Check, ShieldAlert } from 'lucide-react'
import { api } from '../services/api'
import DosAndDontsCard from '../components/DosAndDontsCard'

const TRIAGE_OPTIONS = [
  {
    id: 'sent_money',
    label_en: 'Money was debited / sent via UPI or card',
    label_hi: 'UPI या कार्ड से पैसे कट गए हैं',
    dos: [
      { en: 'Call 1930 immediately (Golden Hour) with your Transaction/UTR ID to freeze the receiver account.', hi: 'पैसे फ्रीज कराने के लिए तुरंत UTR/ट्रांज़ैक्शन ID के साथ 1930 पर कॉल करें।' },
      { en: 'File an online complaint at cybercrime.gov.in and alert your bank branch/app.', hi: 'cybercrime.gov.in पर तुरंत शिकायत दर्ज करें और अपने बैंक को सूचित करें।' },
    ],
    donts: [
      { en: 'Do NOT search Google for bank helpline numbers — use only official bank app/passbook numbers.', hi: 'Google पर बैंक हेल्पलाइन नंबर न खोजें — केवल आधिकारिक पासबुक/ऐप नंबर का उपयोग करें।' },
      { en: 'Do NOT pay any "refund processing charge" to recover stolen money.', hi: 'चोरी हुए पैसे वापस पाने के लिए किसी को कोई "प्रोसेसिंग शुल्क" न दें।' },
    ],
  },
  {
    id: 'shared_otp',
    label_en: 'Shared an OTP, CVV, or bank password',
    label_hi: 'गलती से OTP, CVV या बैंक पासवर्ड बता दिया',
    dos: [
      { en: 'Immediately block your debit/credit card and change netbanking/UPI passwords.', hi: 'तुरंत अपना डेबिट/क्रेडिट कार्ड ब्लॉक करें और नेटबैंकिंग/UPI पासवर्ड बदलें।' },
      { en: 'Turn off international & online transactions in your mobile banking app.', hi: 'मोबाइल बैंकिंग ऐप में ऑनलाइन और अंतर्राष्ट्रीय ट्रांज़ैक्शन बंद करें।' },
    ],
    donts: [
      { en: 'Do NOT stay on the phone with the scammer or share a second OTP to "cancel" anything.', hi: 'कैंसल करने के बहाने दोबारा कोई OTP साझा न करें और तुरंत कॉल काट दें।' },
      { en: 'Do NOT ignore strange SMS alerts — monitor your mini-statement immediately.', hi: 'आने वाले SMS अलर्ट को अनदेखा न करें — तुरंत अपना मिनी-स्टेटमेंट जांचें।' },
    ],
  },
  {
    id: 'installed_app',
    label_en: 'Installed AnyDesk / TeamViewer / unknown APK',
    label_hi: 'AnyDesk / TeamViewer या अनजान APK इंस्टॉल कर लिया',
    dos: [
      { en: 'Disconnect Wi-Fi / Mobile Data immediately (turn on Airplane Mode) to cut remote access.', hi: 'रिमोट एक्सेस रोकने के लिए तुरंत Wi-Fi / मोबाइल डेटा बंद करें (Airplane Mode ऑन करें)।' },
      { en: 'Uninstall the remote/APK app and scan your phone before reconnecting.', hi: 'उस ऐप को अनइंस्टॉल करें और डेटा चालू करने से पहले फोन स्कैन करें।' },
    ],
    donts: [
      { en: 'Do NOT open banking or UPI apps while the remote-access app is still installed.', hi: 'जब तक रिमोट ऐप हटा न दें, तब तक कोई बैंक या UPI ऐप न खोलें।' },
      { en: 'Do NOT type any PIN or password on screen while someone is watching remotely.', hi: 'जब कोई स्क्रीन देख रहा हो तो कभी भी PIN या पासवर्ड टाइप न करें।' },
    ],
  },
  {
    id: 'digital_arrest',
    label_en: 'Receiving "Digital Arrest" / Police / Customs call',
    label_hi: '"डिजिटल अरेस्ट" / पुलिस / कस्टम्स की धमकी भरी कॉल आ रही है',
    dos: [
      { en: 'Hang up immediately — real police/CBI/Customs NEVER arrest people on video calls.', hi: 'तुरंत कॉल काट दें — असली पुलिस/CBI/कस्टम्स कभी वीडियो कॉल पर गिरफ्तारी नहीं करते।' },
      { en: 'Inform a family member and report the number at Chakshu (sancharsaathi.gov.in) or 1930.', hi: 'परिवार को बताएं और नंबर की रिपोर्ट Chakshu (sancharsaathi.gov.in) या 1930 पर करें।' },
    ],
    donts: [
      { en: 'Do NOT stay isolated on Skype/WhatsApp video calls or transfer "clearance/bail money".', hi: 'डरकर Skype/WhatsApp वीडियो कॉल पर न रुकें और न ही कोई "जमानत राशि" भेजें।' },
      { en: 'Do NOT share Aadhaar, PAN, or bank balances with unverified video callers.', hi: 'अपरिचित वीडियो कॉलर को आधार, पैन या बैंक बैलेंस की जानकारी न दें।' },
    ],
  },
]

export default function Community() {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const [stats, setStats] = useState(null)
  const [triageId, setTriageId] = useState(TRIAGE_OPTIONS[0].id)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.getCommunityStats().then(setStats)
  }, [])

  const activeTriage = TRIAGE_OPTIONS.find((item) => item.id === triageId) || TRIAGE_OPTIONS[0]

  const shareText = isHi
    ? '⚠️ साइबर सुरक्षा अलर्ट (Cyber Shield):\n✅ क्या करें: लिंक पर क्लिक करने के बजाय सीधे आधिकारिक बैंक/सरकारी ऐप खोलें। ठगी होने पर तुरंत 1930 पर कॉल करें।\n🚫 क्या न करें: पैसे पाने के लिए कभी UPI PIN न डालें, QR स्कैन न करें, OTP न बताएं और "डिजिटल अरेस्ट" कॉल से न डरें!'
    : '⚠️ Cyber Safety Alert (Cyber Shield):\n✅ DO: Always open official bank/govt apps directly. If scammed, call 1930 immediately & report at cybercrime.gov.in.\n🚫 DON’T: Never enter UPI PIN or scan QR to RECEIVE money, never share OTPs, never install AnyDesk, and never fall for "Digital Arrest" video calls!'

  const copyShareAlert = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  if (!stats) {
    return (
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center text-slate-400 text-sm">
        Loading community analytics...
      </div>
    )
  }

  const categoryData = stats.category_breakdown.map((item) => ({
    name: isHi ? item.label_hi : item.label,
    accuracy: item.awareness_accuracy,
    incidents: item.incidents_analyzed,
  }))

  const riskData = stats.risk_distribution.map((item) => ({
    name: isHi ? item.name_hi : item.name,
    value: item.count,
    color: item.color,
  }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('community.title')}</h1>
          <p className="text-sm text-slate-400 mt-1">{t('community.subtitle')}</p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
          <Lock className="h-3.5 w-3.5" />
          <span>{t('community.privacyNote')}</span>
        </div>
      </div>

      {/* Emergency Triage: What To Do / What NOT To Do */}
      <div className="rounded-2xl bg-slate-900/80 border border-rose-500/30 p-6 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-white">{t('community.triageTitle')}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{t('community.triageSubtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {TRIAGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTriageId(opt.id)}
              className={`text-left rounded-xl p-3 border text-xs font-semibold transition cursor-pointer ${
                triageId === opt.id
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {isHi ? opt.label_hi : opt.label_en}
            </button>
          ))}
        </div>

        <DosAndDontsCard
          dos={activeTriage.dos}
          donts={activeTriage.donts}
        />
      </div>

      {/* One-Click Shareable Family Safety Alert */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white">{t('community.shareTitle')}</h2>
          <button
            type="button"
            onClick={copyShareAlert}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? t('community.copied') : t('community.copyAlert')}</span>
          </button>
        </div>
        <pre className="whitespace-pre-wrap rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs text-slate-200 font-sans leading-relaxed">
          {shareText}
        </pre>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
          <div className="text-xs text-slate-400">{t('community.learners')}</div>
          <div className="text-2xl font-extrabold text-cyan-400 mt-1">
            {stats.total_community_learners}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
          <div className="text-xs text-slate-400">{t('community.totalScans')}</div>
          <div className="text-2xl font-extrabold text-amber-400 mt-1">
            {stats.total_scans_analyzed}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
          <div className="text-xs text-slate-400">{t('community.modulesDone')}</div>
          <div className="text-2xl font-extrabold text-emerald-400 mt-1">
            {stats.modules_completed_total}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5">
          <div className="text-xs text-slate-400">{t('community.readiness')}</div>
          <div className="text-2xl font-extrabold text-violet-400 mt-1">
            {stats.average_readiness_score}%
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
          <h2 className="text-sm font-bold text-white mb-4">{t('community.chartCategories')}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -15, bottom: 20 }}>
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} interval={0} angle={-12} textAnchor="end" />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="accuracy" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
          <h2 className="text-sm font-bold text-white mb-4">{t('community.chartRisk')}</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {riskData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {riskData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Official Reporting Guide */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-white">{t('community.reportingTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.reporting_channels.map((ch) => (
            <div
              key={ch.contact}
              className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  {isHi ? ch.name_hi : ch.name}
                </span>
                <PhoneCall className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 text-xs font-bold">
                <span>{ch.contact}</span>
                <ExternalLink className="h-3 w-3" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isHi ? ch.detail_hi : ch.detail_en}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
