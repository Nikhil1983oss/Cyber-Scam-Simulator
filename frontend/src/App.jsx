import React, { useCallback, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import AuthModal from './components/AuthModal'
import ExtensionModal from './components/ExtensionModal'
import SafetyBot from './components/SafetyBot'
import Dashboard from './pages/Dashboard'
import Detector from './pages/Detector'
import Simulator from './pages/Simulator'
import VirtualLab from './pages/VirtualLab'
import Learning from './pages/Learning'
import Community from './pages/Community'
import { api, setStoredToken } from './services/api'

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
      const prog = await api.getUserProgress()
      setProgress(prog)
    } catch {
      setBackendOnline(false)
    }
  }, [])

  useEffect(() => {
    refreshState()
  }, [refreshState])

  const handleSignOut = () => {
    setStoredToken('')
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
      </main>

      <footer className="border-t border-slate-800/80 py-5 px-4 text-center text-xs text-slate-500">
        Cyber Shield — Team Alpha (Nikhil Kumar Sharma • Mayank Jaggi • Kartik Dalal • Yashveer Singh)
      </footer>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={() => refreshState()}
      />
      <ExtensionModal open={extOpen} onClose={() => setExtOpen(false)} />
      <SafetyBot activeTab={activeTab} />
    </div>
  )
}
