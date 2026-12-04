import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Bot,
  X,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ScanEye,
  BookMarked,
} from 'lucide-react'
import { api } from '../services/api'

const SCREEN_CONTEXT = {
  dashboard: {
    en: 'You are on the Dashboard. Here you can view your Cyber Safety Score, Golden DOs & DON’Ts, and launch any scanner or simulation.',
    hi: 'आप डैशबोर्ड पर हैं। यहाँ आप अपना साइबर सुरक्षा स्कोर, गोल्डन नियम और कोई भी स्कैनर या सिमुलेशन खोल सकते हैं।',
  },
  virtual: {
    en: 'You are in Virtual Simulation. Tap glowing 🔍 clues on the Virtual Phone to see why an SMS, QR code, or video call is a scam before choosing an action.',
    hi: 'आप वर्चुअल सिमुलेशन में हैं। किसी SMS, QR या वीडियो कॉल में ठगी के संकेत देखने के लिए फोन पर चमकते 🔍 संकेतों पर टैप करें।',
  },
  detector: {
    en: 'You are in the Scam Detector. Paste any suspicious SMS, link, or select a call situation to inspect its 0–100 risk score and exact DOs & DON’Ts.',
    hi: 'आप स्कैम डिटेक्टर में हैं। जोखिम स्कोर और क्या करें/क्या न करें देखने के लिए कोई भी संदिग्ध संदेश, लिंक या कॉल स्थिति चुनें।',
  },
  simulator: {
    en: 'You are in the Scam Quiz Simulator. Read the scenario carefully, choose Safe or Scam, and flag every red clue to earn XP.',
    hi: 'आप स्कैम क्विज़ सिमुलेटर में हैं। संदेश ध्यान से पढ़ें, सुरक्षित या स्कैम चुनें और XP कमाने के लिए खतरे के संकेत चुनें।',
  },
  learning: {
    en: 'You are in the Learning Center (LMS). Review each module’s DOs vs DON’Ts and pass the short quiz (60%+) to unlock badges.',
    hi: 'आप लर्निंग सेंटर में हैं। प्रत्येक मॉड्यूल के नियम पढ़ें और बैज अनलॉक करने के लिए क्विज़ (60%+) पास करें।',
  },
  community: {
    en: 'You are in the Community Action Hub. Use the Emergency Triage tool if someone was scammed, copy a family WhatsApp alert, or check 1930 reporting steps.',
    hi: 'आप कम्युनिटी एक्शन हब में हैं। ठगी होने पर तुरंत एक्शन गाइड देखें, परिवार के लिए WhatsApp अलर्ट कॉपी करें या 1930 रिपोर्टिंग जानें।',
  },
}

const PROTOCOLS = [
  {
    id: 'upi',
    label_en: 'UPI / QR Protocol',
    label_hi: 'UPI / QR नियम',
    reply_en:
      '🛡️ UPI Safety Protocol:\n• DO: Verify money received inside your official bank balance history.\n• DON’T: Never enter your UPI PIN, scan a QR code, or accept a collect request to RECEIVE money.',
    reply_hi:
      '🛡️ UPI सुरक्षा नियम:\n• करें: पैसे आने की पुष्टि अपने आधिकारिक बैंक बैलेंस में करें।\n• न करें: पैसे प्राप्त करने के लिए कभी UPI PIN न डालें और न QR स्कैन करें।',
  },
  {
    id: 'kyc',
    label_en: 'KYC / Link Protocol',
    label_hi: 'KYC / लिंक नियम',
    reply_en:
      '🛡️ KYC & Link Protocol:\n• DO: Open your official bank app directly to check KYC.\n• DON’T: Never click .xyz/.top/bit.ly links in SMS or enter CVV/OTP on unverified webpages.',
    reply_hi:
      '🛡️ KYC व लिंक नियम:\n• करें: KYC जांचने के लिए सीधे आधिकारिक बैंक ऐप खोलें।\n• न करें: SMS में आए .xyz/.top/bit.ly लिंक पर क्लिक न करें और न CVV/OTP डालें।',
  },
  {
    id: 'call',
    label_en: 'Digital Arrest Protocol',
    label_hi: 'डिजिटल अरेस्ट नियम',
    reply_en:
      '🛡️ Call & Video Protocol:\n• DO: Hang up immediately, inform family, and report on 1930 or sancharsaathi.gov.in.\n• DON’T: Never stay on Skype/WhatsApp video calls under "Digital Arrest" threats or pay clearance money.',
    reply_hi:
      '🛡️ वीडियो कॉल नियम:\n• करें: तुरंत कॉल काटें, परिवार को बताएं और 1930 पर रिपोर्ट करें।\n• न करें: नकली "डिजिटल अरेस्ट" के डर से वीडियो कॉल पर न रुकें और न पैसे भेजें।',
  },
  {
    id: 'emergency',
    label_en: '1930 Golden Hour',
    label_hi: '1930 गोल्डन ऑवर',
    reply_en:
      '🚨 Emergency Protocol (If Scammed):\n1. Call 1930 immediately (within 15–60 mins) to freeze stolen funds.\n2. File a complaint at cybercrime.gov.in with screenshots & UTR ID.\n3. Block cards/UPI inside your bank app.',
    reply_hi:
      '🚨 आपातकालीन नियम (ठगी होने पर):\n1. पैसे फ्रीज कराने के लिए तुरंत 1930 पर कॉल करें।\n2. स्क्रीनशॉट व UTR ID के साथ cybercrime.gov.in पर शिकायत दर्ज करें।\n3. बैंक ऐप से तुरंत कार्ड और UPI ब्लॉक करें।',
  },
]

export default function SafetyBot({ activeTab }) {
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [checking, setChecking] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text_en:
        'Hi! I am Cyber Shield Bot. Ask me for safety protocols, tap "What’s on my screen?", or paste any suspicious message/link to check if it is a threat.',
      text_hi:
        'नमस्ते! मैं साइबर शील्ड बॉट हूँ। मुझसे सुरक्षा नियम पूछें, "मेरी स्क्रीन पर क्या है?" दबाएं, या जांचने के लिए कोई भी संदिग्ध संदेश/लिंक पेस्ट करें।',
    },
  ])

  const pushBotMessage = (msg) => {
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), sender: 'bot', ...msg }])
  }

  const handleExplainScreen = () => {
    const ctx = SCREEN_CONTEXT[activeTab] || SCREEN_CONTEXT.dashboard
    pushBotMessage({
      text_en: `📺 Current Screen Insight:\n${ctx.en}`,
      text_hi: `📺 वर्तमान स्क्रीन जानकारी:\n${ctx.hi}`,
    })
  }

  const handleProtocolClick = (proto) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: isHi ? proto.label_hi : proto.label_en },
      { id: Date.now() + 1, sender: 'bot', text_en: proto.reply_en, text_hi: proto.reply_hi },
    ])
  }

  const handleSend = async (e) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || checking) return

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text: trimmed }])
    setInput('')

    // Check if user is asking for protocols or screen info
    const lower = trimmed.toLowerCase()
    if (/^(help|protocol|rules|what to do|screen|where am i)/i.test(lower)) {
      if (lower.includes('screen') || lower.includes('where')) {
        handleExplainScreen()
      } else {
        handleProtocolClick(PROTOCOLS[3])
      }
      return
    }

    setChecking(true)
    try {
      const looksUrl = /^(https?:\/\/|www\.)\S+$/i.test(trimmed)
      const res = looksUrl
        ? await api.detectUrl({ url: trimmed })
        : await api.detectMessage({ text: trimmed, channel: 'safety_bot' })

      const score = res.risk_score ?? 0
      const isThreat = score >= 60
      const firstIndEn = res.indicators?.[0]?.en || res.summary_en
      const firstIndHi = res.indicators?.[0]?.hi || res.summary_hi
      const firstDoEn = res.dos?.[0]?.en || 'Verify through official apps only.'
      const firstDoHi = res.dos?.[0]?.hi || 'केवल आधिकारिक ऐप से पुष्टि करें।'
      const firstDontEn = res.donts?.[0]?.en || 'Do not share OTP, CVV, or UPI PIN.'
      const firstDontHi = res.donts?.[0]?.hi || 'OTP, CVV या UPI PIN साझा न करें।'

      pushBotMessage({
        threat: isThreat,
        score,
        text_en: `${isThreat ? '🚨 THREAT DETECTED' : score >= 30 ? '⚠️ CAUTION' : '✅ LOOKS SAFE'} (Risk ${score}/100)\n• Finding: ${firstIndEn}\n• DO: ${firstDoEn}\n• DON’T: ${firstDontEn}`,
        text_hi: `${isThreat ? '🚨 खतरा मिला' : score >= 30 ? '⚠️ सावधानी' : '✅ सुरक्षित प्रतीत होता है'} (जोखिम ${score}/100)\n• संकेत: ${firstIndHi}\n• करें: ${firstDoHi}\n• न करें: ${firstDontHi}`,
      })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs sm:text-sm shadow-2xl shadow-cyan-500/25 hover:scale-105 transition cursor-pointer"
        >
          <Bot className="h-5 w-5" />
          <span>{isHi ? 'सेफ्टी बॉट से पूछें' : 'Ask Safety Bot'}</span>
        </button>
      ) : (
        <div className="w-[350px] sm:w-[390px] rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl overflow-hidden flex flex-col max-h-[540px]">
          {/* Bot Header */}
          <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                <Bot className="h-4 w-4 text-cyan-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>{isHi ? 'साइबर शील्ड सेफ्टी बॉट' : 'Cyber Shield Safety Bot'}</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-[10px] text-slate-400">
                  {isHi ? 'स्क्रीन पहचान • खतरा जांच • प्रोटोकॉल' : 'Screen Helper • Threat Detector • Protocols'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-white p-1 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick Action Chips */}
          <div className="px-3 py-2 bg-slate-950/60 border-b border-slate-800 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleExplainScreen}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
            >
              <ScanEye className="h-3 w-3" />
              <span>{isHi ? 'स्क्रीन पर क्या है?' : "What's on screen?"}</span>
            </button>
            {PROTOCOLS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleProtocolClick(p)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
              >
                <BookMarked className="h-3 w-3 text-amber-400" />
                <span>{isHi ? p.label_hi : p.label_en}</span>
              </button>
            ))}
          </div>

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#080d18]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-line leading-relaxed border ${
                    m.sender === 'user'
                      ? 'bg-cyan-500 text-slate-950 font-semibold border-cyan-400 rounded-br-sm'
                      : m.threat
                      ? 'bg-rose-950/70 border-rose-500/50 text-rose-100 rounded-bl-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  {m.sender === 'bot' && m.score !== undefined && (
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      {m.threat ? (
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                      <span>{m.threat ? 'Threat Detector' : 'Safety Check'}</span>
                    </div>
                  )}
                  {m.sender === 'user' ? m.text : isHi ? m.text_hi : m.text_en}
                </div>
              </div>
            ))}
            {checking && (
              <div className="text-[11px] text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 animate-spin" />
                <span>{isHi ? 'खतरे की जांच हो रही है...' : 'Scanning for threats...'}</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isHi
                  ? 'संदिग्ध संदेश, लिंक या सवाल लिखें...'
                  : 'Paste suspicious text/link or ask...'
              }
              className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || checking}
              className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
