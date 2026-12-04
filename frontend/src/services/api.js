import {
  fallbackAnalyzeMessage,
  fallbackAnalyzeUrl,
  fallbackCompleteModule,
  fallbackSubmitSimulation,
  getFallbackCommunityStats,
  getFallbackModules,
  getFallbackScenarios,
} from './offlineFallback'

const API_BASE = import.meta.env.VITE_API_BASE || ''

export function getStoredToken() {
  return localStorage.getItem('cyber_shield_token') || ''
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('cyber_shield_token', token)
  } else {
    localStorage.removeItem('cyber_shield_token')
  }
}

async function request(path, options = {}) {
  const token = getStoredToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`)
  }
  return data
}

async function withFallback(remoteFn, fallbackFn) {
  try {
    return await remoteFn()
  } catch {
    return fallbackFn()
  }
}

export const api = {
  getHealth: () => request('/api/health'),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/api/auth/me'),
  detectMessage: (payload) =>
    withFallback(
      () => request('/api/detection/message', { method: 'POST', body: JSON.stringify(payload) }),
      () => fallbackAnalyzeMessage(payload.text, payload.channel)
    ),
  detectUrl: (payload) =>
    withFallback(
      () => request('/api/detection/url', { method: 'POST', body: JSON.stringify(payload) }),
      () => fallbackAnalyzeUrl(payload.url)
    ),
  getScenarios: (category = 'all', difficulty = 'all') =>
    withFallback(
      () =>
        request(
          `/api/scenarios?category=${encodeURIComponent(category)}&difficulty=${encodeURIComponent(difficulty)}`
        ),
      () => getFallbackScenarios(category, difficulty)
    ),
  submitSimulation: (payload) =>
    withFallback(
      () => request('/api/simulations/submit', { method: 'POST', body: JSON.stringify(payload) }),
      () => fallbackSubmitSimulation(payload)
    ),
  getLearningModules: () =>
    withFallback(() => request('/api/learning'), () => getFallbackModules()),
  completeLearningModule: (moduleId, answers) =>
    withFallback(
      () =>
        request(`/api/learning/${moduleId}/complete`, {
          method: 'POST',
          body: JSON.stringify({ answers }),
        }),
      () => fallbackCompleteModule(moduleId, answers)
    ),
  getUserProgress: () =>
    withFallback(
      () => request('/api/users/progress'),
      () => ({
        user: { id: 1, name: 'Community Learner', role: 'guest', xp: 0, level: 1 },
        cyber_safety_score: 25,
        scans_completed: 0,
        scenarios_mastered: 0,
        total_scenarios: 5,
        modules_completed: 0,
        total_modules: 4,
        badges: [],
      })
    ),
  getCommunityStats: () =>
    withFallback(() => request('/api/community/stats'), () => getFallbackCommunityStats()),
}
