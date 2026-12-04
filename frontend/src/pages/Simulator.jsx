import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Flag,
  Flame,
} from 'lucide-react'
import { api } from '../services/api'
import DosAndDontsCard from '../components/DosAndDontsCard'

export default function Simulator({ onDataUpdated }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [scenarios, setScenarios] = useState([])
  const [category, setCategory] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [decision, setDecision] = useState('')
  const [flaggedClues, setFlaggedClues] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(false)
  const [streak, setStreak] = useState(0)
  const [localSolvedIds, setLocalSolvedIds] = useState([])

  const fetchScenarios = async (cat = category, diff = difficulty) => {
    const data = await api.getScenarios(cat, diff)
    setScenarios(data.scenarios || [])
    setSelectedIndex(0)
    setDecision('')
    setFlaggedClues([])
    setFeedback(null)
  }

  useEffect(() => {
    fetchScenarios(category, difficulty)
  }, [category, difficulty])

  const active = scenarios[selectedIndex] || null

  const toggleClue = (clueId) => {
    if (feedback) return
    setFlaggedClues((prev) =>
      prev.includes(clueId) ? prev.filter((id) => id !== clueId) : [...prev, clueId]
    )
  }

  const handleSubmit = async () => {
    if (!active || !decision) return
    setLoading(true)
    try {
      const res = await api.submitSimulation({
        scenario_id: active.id,
        selected_answer: decision,
        flagged_clues: flaggedClues,
      })
      setFeedback(res)
      if (res.is_correct) {
        setStreak((s) => s + 1)
        setLocalSolvedIds((prev) => (prev.includes(active.id) ? prev : [...prev, active.id]))
      } else {
        setStreak(0)
      }
      if (onDataUpdated) onDataUpdated()
    } finally {
      setLoading(false)
    }
  }

  const handleSelectScenario = (idx) => {
    setSelectedIndex(idx)
    setDecision('')
    setFlaggedClues([])
    setFeedback(null)
  }

  const handleNext = () => {
    if (scenarios.length === 0) return
    handleSelectScenario((selectedIndex + 1) % scenarios.length)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('simulator.title')}</h1>
          <p className="text-sm text-slate-400 mt-1">{t('simulator.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <Flame className="h-4 w-4" />
            <span>{t('simulator.streak')}: {streak}</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-bold">
            {t('simulator.solved')}: {localSolvedIds.length}/{scenarios.length}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">{t('simulator.allCategories')}</option>
            <option value="phishing">Phishing & KYC</option>
            <option value="upi_otp">UPI & OTP</option>
            <option value="job_scam">Job & Internship</option>
            <option value="parcel_impersonation">Parcel & Digital Arrest</option>
            <option value="social_lottery">Social & Community</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">{t('simulator.allDifficulties')}</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2 max-h-[640px] overflow-y-auto pr-1">
          {scenarios.map((item, idx) => {
            const isMastered = item.mastered || localSolvedIds.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectScenario(idx)}
                className={`w-full text-left rounded-xl p-3.5 border transition cursor-pointer ${
                  idx === selectedIndex
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-cyan-300 font-semibold">
                    {item.channel} • {item.difficulty}
                  </span>
                  {isMastered && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('simulator.mastered')}
                    </span>
                  )}
                </div>
                <div className="font-semibold text-sm mt-1">
                  {isHi ? item.title_hi : item.title_en}
                </div>
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-6">
          {active && (
            <>
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-cyan-400" />
                    <span className="font-semibold text-slate-200">{active.channel}</span>
                  </div>
                  <span className="font-mono text-slate-400">{active.sender}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                  {isHi ? active.message_hi : active.message_en}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('simulator.step1')}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setDecision('scam')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-sm transition cursor-pointer ${
                      decision === 'scam'
                        ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" />
                    <span>{t('simulator.btnScam')}</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setDecision('safe')}
                    className={`flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-sm transition cursor-pointer ${
                      decision === 'safe'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{t('simulator.btnSafe')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('simulator.step2')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {active.red_flags.map((flag) => {
                    const checked = flaggedClues.includes(flag.id)
                    return (
                      <button
                        key={flag.id}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => toggleClue(flag.id)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border text-left transition cursor-pointer ${
                          checked
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <Flag className="h-3.5 w-3.5 shrink-0" />
                        <span>{isHi ? flag.hi : flag.en}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {!feedback ? (
                <button
                  type="button"
                  disabled={!decision || loading}
                  onClick={handleSubmit}
                  className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition cursor-pointer disabled:opacity-50"
                >
                  {loading ? t('simulator.submitting') : t('simulator.submit')}
                </button>
              ) : (
                <div
                  className={`rounded-2xl border p-5 space-y-4 ${
                    feedback.is_correct
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-rose-500/10 border-rose-500/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-base">
                      {feedback.is_correct ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-400" />
                      )}
                      <span className={feedback.is_correct ? 'text-emerald-200' : 'text-rose-200'}>
                        {feedback.is_correct ? t('simulator.correct') : t('simulator.incorrect')}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-slate-950 text-cyan-300 text-xs font-bold border border-slate-800">
                      +{feedback.xp_earned} XP • {t('simulator.cluesMatched')}: {feedback.matched_clues}/
                      {feedback.total_clues}
                    </span>
                  </div>

                  <div className="text-sm text-slate-100">
                    <strong className="text-cyan-300">{t('simulator.explanation')}: </strong>
                    {isHi ? feedback.explanation_hi : feedback.explanation_en}
                  </div>

                  <DosAndDontsCard dos={feedback.dos || []} donts={feedback.donts || []} />

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    <span>{t('simulator.nextScenario')}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
