import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Puzzle, Download, Copy, Check, Monitor, ShieldCheck } from 'lucide-react'

const EXT_PATH = 'C:\\Users\\nikhi\\.gemini\\antigravity\\scratch\\cyber-scam-simulator\\extension'
const GUARD_CMD = '.\\backend\\.venv\\Scripts\\python.exe desktop-guard\\cyber_shield_guard.py'

export default function ExtensionModal({ open, onClose }) {
  const { i18n } = useTranslation()
  const isHi = i18n.language === 'hi'
  const [copiedKey, setCopiedKey] = useState('')

  if (!open) return null

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(''), 1800)
    } catch {
      setCopiedKey('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Puzzle className="h-6 w-6 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              {isHi
                ? 'Cyber Shield ब्राउज़र एक्सटेंशन और बैकग्राउंड ऐप जोड़ें'
                : 'Add Cyber Shield Live Extension & Background Guard'}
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

        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-100 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            {isHi
              ? 'स्क्रॉल करते समय या किसी भी वेबसाइट पर काम करते हुए यह अपने आप साइट, लिंक, फोटो/QR और टेक्स्ट को जांचकर तुरंत स्कैम अलर्ट व सुरक्षित जवाब देता है।'
              : 'Runs live in the background while you scroll or browse — automatically inspects websites, links, photos/QR codes, and visible text for scams.'}
          </span>
        </div>

        {/* Browser Extension Section */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-cyan-300">
              1. Chrome / Edge Browser Extension
            </span>
            <a
              href="/api/extension/download"
              download="cyber-shield-extension.zip"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Extension (.zip)</span>
            </a>
          </div>

          <ol className="text-xs text-slate-300 space-y-2 list-decimal pl-4">
            <li>
              Open{' '}
              <button
                type="button"
                onClick={() => copyText('chrome', 'chrome://extensions')}
                className="px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono cursor-pointer hover:bg-slate-700"
              >
                chrome://extensions {copiedKey === 'chrome' ? '✓' : '(copy)'}
              </button>{' '}
              (or <span className="font-mono text-cyan-300">edge://extensions</span>)
            </li>
            <li>Turn ON <strong>Developer mode</strong> (top-right toggle).</li>
            <li>
              Click <strong>Load unpacked</strong> and select the extension folder:
              <div className="mt-1.5 flex items-center gap-2">
                <code className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-[11px] text-amber-200 break-all">
                  {EXT_PATH}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('path', EXT_PATH)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700 cursor-pointer shrink-0 inline-flex items-center gap-1"
                >
                  {copiedKey === 'path' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'path' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </li>
          </ol>
        </div>

        {/* Windows Background App Section */}
        <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Monitor className="h-4 w-4" />
            <span>2. Windows Background Screen Guard App</span>
          </div>
          <p className="text-xs text-slate-300">
            Monitors active window titles (such as AnyDesk/TeamViewer or phishing domains) and auto-checks copied text/links (`Ctrl+C`) in the background.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-[11px] text-cyan-200 break-all">
              {GUARD_CMD}
            </code>
            <button
              type="button"
              onClick={() => copyText('guard', GUARD_CMD)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white border border-slate-700 cursor-pointer shrink-0 inline-flex items-center gap-1"
            >
              {copiedKey === 'guard' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'guard' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
