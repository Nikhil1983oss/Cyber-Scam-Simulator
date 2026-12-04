import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BookOpen, CheckCircle2, Clock, Award, ArrowLeft } from 'lucide-react'
import { api } from '../services/api'
import DosAndDontsCard from '../components/DosAndDontsCard'

export default function Learning({ onDataUpdated }) {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [modules, setModules] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [quizMode, setQuizMode] = useState(false)
  const [answers, setAnswers] = useState({})
  const [quizResult, setQuizResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [localPassedMap, setLocalPassedMap] = useState({})

  const loadModules = async () => {
    const data = await api.getLearningModules()
    const list = data.modules || []
    setModules(list)
    if (!selectedId && list.length > 0) {
      setSelectedId(list[0].id)
    }
  }

  useEffect(() => {
    loadModules()
  }, [])

  const active = modules.find((m) => m.id === selectedId) || modules[0] || null

  const selectModule = (id) => {
    setSelectedId(id)
    setQuizMode(false)
    setAnswers({})
    setQuizResult(null)
  }

  const handleSubmitQuiz = async () => {
    if (!active) return
    const orderedAnswers = active.quiz.map((_, idx) => answers[idx] ?? -1)
    if (orderedAnswers.some((v) => v < 0)) return

    setSubmitting(true)
    try {
      const res = await api.completeLearningModule(active.id, orderedAnswers)
      setQuizResult(res)
      if (res.passed) {
        setLocalPassedMap((prev) => ({ ...prev, [active.id]: res.quiz_score }))
      }
      await loadModules()
      if (onDataUpdated) onDataUpdated()
    } finally {
      setSubmitting(false)
    }
  }

  const allCompleted =
    modules.length > 0 && modules.every((m) => m.completed || localPassedMap[m.id] !== undefined)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('learning.title')}</h1>
        <p className="text-sm text-slate-400 mt-1">{t('learning.subtitle')}</p>
      </div>

      {allCompleted && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500/20 via-cyan-500/15 to-amber-500/15 border border-emerald-400/40 p-5 flex items-center gap-4">
          <Award className="h-9 w-9 text-amber-400 shrink-0" />
          <div>
            <div className="text-base font-extrabold text-white">
              {isHi ? 'बधाई हो! आप Cyber Guardian प्रमाणित हो गए हैं!' : 'Congratulations! Cyber Guardian Training Completed!'}
            </div>
            <div className="text-xs text-slate-200 mt-0.5">
              {isHi
                ? 'आपने सभी 4 जागरूकता मॉड्यूल पास कर लिए हैं। अपने परिवार और दोस्तों को भी जागरूक करें!'
                : 'You passed all 4 awareness modules. Share what you learned to protect your family and community.'}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-3">
          {modules.map((mod) => {
            const done = mod.completed || localPassedMap[mod.id] !== undefined
            const bestScore = mod.best_quiz_score || localPassedMap[mod.id] || 0
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => selectModule(mod.id)}
                className={`w-full text-left rounded-2xl p-4 border transition cursor-pointer ${
                  active?.id === mod.id
                    ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-cyan-300 font-semibold">{mod.difficulty}</span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('learning.completed')} ({bestScore}%)
                    </span>
                  ) : (
                    <span className="text-amber-300 font-semibold">+{mod.xp_reward} XP</span>
                  )}
                </div>
                <div className="font-bold text-sm">{isHi ? mod.title_hi : mod.title_en}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{mod.duration_mins} min</span>
                </div>
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-8 rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
          {active && !quizMode && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold mb-1">
                  <BookOpen className="h-4 w-4" />
                  <span>{active.difficulty} • +{active.xp_reward} XP</span>
                </div>
                <h2 className="text-xl font-bold text-white">
                  {isHi ? active.title_hi : active.title_en}
                </h2>
                <p className="text-sm text-slate-300 mt-1.5">
                  {isHi ? active.description_hi : active.description_en}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('learning.keyConcepts')}
                </h3>
                {active.content.key_points.map((pt, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1"
                  >
                    <div className="font-semibold text-sm text-cyan-200">
                      {isHi ? pt.title_hi : pt.title_en}
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {isHi ? pt.body_hi : pt.body_en}
                    </p>
                  </div>
                ))}
              </div>

              {/* Dedicated What To Do / What NOT To Do Comparison */}
              <DosAndDontsCard dos={active.dos || []} donts={active.donts || []} />

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t('learning.checklist')}
                </h3>
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2">
                  {active.content.checklist.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-slate-200">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{isHi ? item.hi : item.en}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuizMode(true)
                  setAnswers({})
                  setQuizResult(null)
                }}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer transition"
              >
                {t('learning.startQuiz')}
              </button>
            </div>
          )}

          {active && quizMode && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setQuizMode(false)}
                className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{t('learning.backToLessons')}</span>
              </button>

              <h2 className="text-xl font-bold text-white">
                {isHi ? active.title_hi : active.title_en}
              </h2>

              <div className="space-y-5">
                {active.quiz.map((q, qIdx) => {
                  const options = isHi ? q.options_hi : q.options_en
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3"
                    >
                      <div className="text-sm font-semibold text-white">
                        {qIdx + 1}. {isHi ? q.question_hi : q.question_en}
                      </div>
                      <div className="space-y-2">
                        {options.map((opt, oIdx) => {
                          const selected = answers[qIdx] === oIdx
                          const isRight = quizResult && quizResult.correct_indices[qIdx] === oIdx
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={Boolean(quizResult)}
                              onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm border transition cursor-pointer ${
                                quizResult
                                  ? isRight
                                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200'
                                    : selected
                                    ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                  : selected
                                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-100'
                                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              {!quizResult ? (
                <button
                  type="button"
                  disabled={
                    submitting ||
                    active.quiz.some((_, idx) => answers[idx] === undefined)
                  }
                  onClick={handleSubmitQuiz}
                  className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-50"
                >
                  {t('learning.submitQuiz')}
                </button>
              ) : (
                <div
                  className={`rounded-2xl border p-5 space-y-2 ${
                    quizResult.passed
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-amber-500/10 border-amber-500/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-white">
                      <Award className="h-5 w-5 text-amber-400" />
                      <span>
                        {quizResult.passed ? t('learning.quizPassed') : t('learning.quizRetry')}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-cyan-300">
                      {quizResult.quiz_score}% (+{quizResult.xp_earned} XP)
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
