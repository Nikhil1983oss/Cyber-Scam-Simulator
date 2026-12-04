import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import AuthModal from './components/AuthModal'
import ExtensionModal from './components/ExtensionModal'
import SafetyBot from './components/SafetyBot'
import Dashboard from './pages/Dashboard'
import { api, setStoredToken } from './services/api'

const Detector = lazy(() => import('./pages/Detector'))
const Simulator = lazy(() => import('./pages/Simulator'))
const VirtualLab = lazy(() => import('./pages/VirtualLab'))
const Learning = lazy(() => import('./pages/Learning'))
const Community = lazy(() => import('./pages/Community'))

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [backendOnline, setBackendOnline] = useState(false)
  const [progress, setProgress] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [extOpen, setExtOpen] = useState(false)

  const refreshState = useCallback(async () => {
    try {
      const health = await api.getHealth()
      setBackendOnline(health.status === 'online')
    } catch {
      setBackendOnline(false)
    }

    try {
      const prog = await api.getUserProgress()
      setProgress(prog)
    } catch {
      // Preserve last known state if fallback fails unexpectedly.
    }
  }, [])

  useEffect(() => {
    refreshState()
  }, [refreshState])

  const handleSignOut = () => {
    setStoredToken('')
    api.clearLocalProfile()
    refreshState()
  }

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        backendOnline={backendOnline}
        user={progress?.user}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenExtension={() => setExtOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center text-slate-400 text-sm">
              Loading Cyber Shield module...
            </div>
          }
        >
          {activeTab === 'dashboard' && (
            <Dashboard
              progress={progress}
              onNavigate={setActiveTab}
              onOpenExtension={() => setExtOpen(true)}
            />
          )}
          {activeTab === 'virtual' && <VirtualLab />}
          {activeTab === 'detector' && <Detector onDataUpdated={refreshState} />}
          {activeTab === 'simulator' && <Simulator onDataUpdated={refreshState} />}
          {activeTab === 'learning' && <Learning onDataUpdated={refreshState} />}
          {activeTab === 'community' && <Community />}
        </Suspense>
      </main>

      <footer className="border-t border-slate-800/80 pt-5 pb-20 sm:pb-8 px-4 text-center text-xs text-slate-500">
        Cyber Shield — Team Alpha (Nikhil Kumar Sharma • Mayank Jaggi • Kartik Dalal • Yashveer Singh)
      </footer>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={() => refreshState()}
        backendOnline={backendOnline}
      />
      <ExtensionModal open={extOpen} onClose={() => setExtOpen(false)} backendOnline={backendOnline} />
      <SafetyBot activeTab={activeTab} />
    </div>
  )
}
