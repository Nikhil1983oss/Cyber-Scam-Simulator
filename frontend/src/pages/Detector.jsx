import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  SearchCode,
  Link2,
  MessageSquareWarning,
  PhoneCall,
  ShieldCheck,
  AlertTriangle,
  Lock,
  Sparkles,
  History,
} from 'lucide-react'
import { api } from '../services/api'
import RiskBadge from '../components/RiskBadge'
import DosAndDontsCard from '../components/DosAndDontsCard'

const MESSAGE_PRESETS = [
  {
    label: 'Bank KYC SMS',
    channel: 'sms',
    text: 'URGENT: Your SBI bank account will be blocked today! Update your KYC immediately at http://sbi-kyc-update.xyz/verify to avoid suspension.',
  },
  {
    label: 'Hinglish UPI QR',
    channel: 'whatsapp',
    text: 'OLX par sofa pasand aaya hai. Maine PhonePe QR code bheja hai, scan karke UPI PIN daalein toh Rs 5,000 aapke account me aa jayenge.',
  },
  {
    label: 'Telegram Job Trap',
    channel: 'whatsapp',
    text: 'Work from home! Earn Rs 5,000 daily by liking YouTube videos. Join Telegram @hr_fast_earn and pay Rs 500 registration fee.',
  },
  {
    label: 'Safe OTP Notice',
    channel: 'sms',
    text: 'Your OTP for login to SBI NetBanking is 482910. Valid for 5 mins. Do NOT share this OTP with anyone.',
  },
]

const URL_PRESETS = [
  { label: 'Fake SBI KYC', url: 'http://sbi-kyc-update.xyz/verify-pan' },
  { label: 'Shortened Link', url: 'https://bit.ly/hdfc-reward-claim' },
  { label: 'Raw IP Phishing', url: 'http://192.168.14.22/paytm-login' },
  { label: 'Official SBI', url: 'https://onlinesbi.sbi' },
]

const SITUATIONS = [
  {
    id: 'digital_arrest',
    label_en: 'Caller on WhatsApp/Skype claims police/customs "Digital Arrest" & demands bail money',
    label_hi: 'WhatsApp/Skype कॉल पर पुलिस/कस्टम्स "डिजिटल अरेस्ट" बताकर पैसे मांग रहे हैं',
    sample_text: 'FedEx parcel seized by Mumbai Customs. Stay on Skype video call for Digital Arrest verification and transfer Rs 45,000 clearance bond.',
  },
  {
    id: 'qr_receive',
    label_en: 'Online buyer sent a QR code or collect request asking for my UPI PIN to pay me',
    label_hi: 'खरीदार ने पैसे भेजने के लिए QR कोड भेजा है और UPI PIN डालने को कह रहा है',
    sample_text: 'I am sending Rs 5,000 on PhonePe. Scan this QR code and enter your UPI PIN to receive money into your account.',
  },
  {
    id: 'remote_app',
    label_en: 'Support caller told me to install AnyDesk / TeamViewer for KYC or electricity bill',
    label_hi: 'कॉलर ने KYC या बिजली बिल के लिए AnyDesk / TeamViewer ऐप इंस्टॉल करने को कहा है',
    sample_text: 'Electricity power will be disconnected tonight! Download AnyDesk app and share 9 digit code immediately.',
  },
  {
    id: 'job_fee',
    label_en: 'Recruiter asks for Rs 500–2,500 registration or laptop deposit fee via UPI',
    label_hi: 'नौकरी या इंटर्नशिप के नाम पर ₹500–2,500 रजिस्ट्रेशन या लैपटॉप शुल्क मांगा जा रहा है',
    sample_text: 'Selected for internship! Pay Rs 2,500 refundable laptop security deposit to HR UPI ID before offer expires.',
  },
]

export default function Detector({ onDataUpdated }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [mode, setMode] = useState('message')
  const [channel, setChannel] = useState('sms')
  const [messageText, setMessageText] = useState('')
  const [urlText, setUrlText] = useState('')
  const [selectedSituation, setSelectedSituation] = useState(SITUATIONS[0].id)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  const runAnalysis = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      let data
      if (mode === 'message') {
        data = await api.detectMessage({ text: messageText, channel })
      } else if (mode === 'url') {
        data = await api.detectUrl({ url: urlText })
      } else {
        const sit = SITUATIONS.find((s) => s.id === selectedSituation) || SITUATIONS[0]
        data = await api.detectMessage({ text: sit.sample_text, channel: 'call' })
      }
      setResult(data)
      setHistory((prev) => [
        {
          id: Date.now(),
          type: mode,
          score: data.risk_score,
          level: data.risk_level,
          label_en: data.risk_label_en,
          label_hi: data.risk_label_hi,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.slice(0, 4),
      ])
      if (onDataUpdated) onDataUpdated()
    } catch (err) {
      setError(err.message || 'Scan failed')
    } finally {
      setLoading(false)
    }
  }

  const score = result?.risk_score ?? 0
  const barColor =
    score >= 80
      ? 'bg-rose-500'
      : score >= 60
      ? 'bg-orange-500'
      : score >= 30
      ? 'bg-amber-400'
      : 'bg-emerald-500'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('detector.title')}</h1>
        <p className="text-sm text-slate-400 mt-1">{t('detector.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-5">
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('message')
                  setResult(null)
                  setError('')
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  mode === 'message' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquareWarning className="h-4 w-4 shrink-0" />
                <span className="truncate">{t('detector.tabMessage')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('url')
                  setResult(null)
                  setError('')
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  mode === 'url' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Link2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{t('detector.tabUrl')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('situation')
                  setResult(null)
                  setError('')
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  mode === 'situation' ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <PhoneCall className="h-4 w-4 shrink-0" />
                <span className="truncate">{t('detector.tabSituation')}</span>
              </button>
            </div>

            <form onSubmit={runAnalysis} className="space-y-4">
              {mode === 'message' && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-medium text-slate-300">
                      {t('detector.channelLabel')}
                    </label>
                    <select
                      value={channel}
                      onChange={(e) => setChannel(e.target.value)}
                      className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="sms">SMS</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                      <option value="social">Social Media DM</option>
                    </select>
                  </div>

                  <textarea
                    rows={5}
                    required
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={t('detector.messagePlaceholder')}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                  />

                  <div className="space-y-2">
                    <div className="text-xs text-slate-400">{t('detector.presetsLabel')}</div>
                    <div className="flex flex-wrap gap-2">
                      {MESSAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setMessageText(preset.text)
                            setChannel(preset.channel)
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 border border-slate-700 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {mode === 'url' && (
                <>
                  <input
                    type="text"
                    required
                    value={urlText}
                    onChange={(e) => setUrlText(e.target.value)}
                    placeholder={t('detector.urlPlaceholder')}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                  />

                  <div className="flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-200">
                    <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{t('detector.staticNotice')}</span>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs text-slate-400">{t('detector.presetsLabel')}</div>
                    <div className="flex flex-wrap gap-2">
                      {URL_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setUrlText(preset.url)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-cyan-300 border border-slate-700 cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {mode === 'situation' && (
                <div className="space-y-2.5">
                  {SITUATIONS.map((sit) => (
                    <button
                      key={sit.id}
                      type="button"
                      onClick={() => setSelectedSituation(sit.id)}
                      className={`w-full text-left rounded-xl p-3.5 border text-xs sm:text-sm transition cursor-pointer ${
                        selectedSituation === sit.id
                          ? 'bg-cyan-500/15 border-cyan-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {isHi ? sit.label_hi : sit.label_en}
                    </button>
                  ))}
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer disabled:opacity-60"
              >
                <SearchCode className="h-4 w-4" />
                <span>{loading ? t('detector.analyzing') : t('detector.analyzeBtn')}</span>
              </button>
            </form>
          </div>

          {history.length > 0 && (
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <History className="h-4 w-4 text-cyan-400" />
                <span>{t('detector.recentScans')}</span>
              </div>
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs"
                  >
                    <span className="uppercase font-semibold text-slate-300">
                      {item.type} • {item.time}
                    </span>
                    <RiskBadge level={item.level} label={`${item.score}/100`} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
          {!result ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center px-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 mb-4">
                <Sparkles className="h-8 w-8 text-cyan-400" />
              </div>
              <h3 className="text-base font-bold text-white">{t('detector.emptyTitle')}</h3>
              <p className="text-sm text-slate-400 mt-1.5 max-w-md">{t('detector.emptyDesc')}</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-400">{t('detector.riskScore')}</div>
                  <div className="text-3xl font-extrabold text-white mt-0.5">
                    {result.risk_score}
                    <span className="text-base font-normal text-slate-400">/100</span>
                  </div>
                </div>
                <RiskBadge
                  level={result.risk_level}
                  label={isHi ? result.risk_label_hi : result.risk_label_en}
                />
              </div>

              <div className="h-3 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.max(4, result.risk_score)}%` }}
                />
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {isHi ? result.summary_hi : result.summary_en}
              </p>

              {result.ml_analysis && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">{t('detector.mlProb')}</div>
                    <div className="text-lg font-bold text-cyan-300">
                      {result.ml_analysis.ml_score}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-950 border border-slate-800 p-3">
                    <div className="text-[11px] text-slate-400">{t('detector.ruleScore')}</div>
                    <div className="text-lg font-bold text-amber-300">{result.rule_score}/100</div>
                  </div>
                </div>
              )}

              {/* Prominent What To Do / What NOT To Do */}
              <DosAndDontsCard dos={result.dos || []} donts={result.donts || []} />

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  {t('detector.indicators')}
                </h4>
                <div className="space-y-2">
                  {result.indicators.map((ind, idx) => (
                    <div
                      key={`${ind.code}-${idx}`}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs"
                    >
                      {ind.severity === 'safe' ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-slate-200">{isHi ? ind.hi : ind.en}</div>
                        {ind.matched_text && (
                          <div className="mt-1 inline-block px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 font-mono text-[11px]">
                            {ind.matched_text}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
