const badgePill = document.getElementById('badgePill')
const toggleGuardBtn = document.getElementById('toggleGuardBtn')
const scoreText = document.getElementById('scoreText')
const sourceNote = document.getElementById('sourceNote')
const reasonsList = document.getElementById('reasonsList')
const safeReply = document.getElementById('safeReply')
const dosList = document.getElementById('dosList')
const dontsList = document.getElementById('dontsList')
const copyReplyBtn = document.getElementById('copyReplyBtn')
const manualInput = document.getElementById('manualInput')
const manualScanBtn = document.getElementById('manualScanBtn')
const apiBaseInput = document.getElementById('apiBaseInput')
const saveApiBtn = document.getElementById('saveApiBtn')

function renderList(el, items) {
  el.innerHTML = ''
  ;(items || []).forEach((txt) => {
    const li = document.createElement('li')
    li.textContent = txt
    el.appendChild(li)
  })
}

function renderResult(res) {
  scoreText.textContent = `${res.risk_score}/100`
  if (res.risk_score >= 60) {
    badgePill.className = 'pill fraud'
    badgePill.textContent = 'FRAUD RISK'
  } else if (res.risk_score >= 30) {
    badgePill.className = 'pill warn'
    badgePill.textContent = 'CAUTION'
  } else {
    badgePill.className = 'pill safe'
    badgePill.textContent = 'SAFE'
  }

  sourceNote.textContent =
    res.source === 'cyber_shield_ai'
      ? `Analyzed by Cyber Shield AI (${(res.apiBase || 'http://127.0.0.1:8000').replace(/^https?:\/\//, '')})`
      : 'Analyzed by Built-in Local Guard'

  renderList(reasonsList, res.reasons)
  safeReply.textContent = res.safe_reply || ''
  renderList(dosList, res.dos)
  renderList(dontsList, res.donts)
}

async function scanActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab) return

  let snapshot = { url: tab.url || '', text: '', links: [], images: [] }
  try {
    snapshot = await chrome.tabs.sendMessage(tab.id, { type: 'GET_SCREEN_SNAPSHOT' })
  } catch {
    // Pages like chrome:// don't allow content scripts
  }

  chrome.runtime.sendMessage(
    {
      type: 'ANALYZE_SCREEN',
      url: snapshot.url || tab.url || '',
      text: snapshot.text || '',
      links: snapshot.links || [],
      images: snapshot.images || [],
    },
    (res) => {
      if (res) renderResult(res)
    }
  )
}

async function initGuardToggle() {
  const stored = await chrome.storage.local.get({ guardEnabled: true })
  const on = stored.guardEnabled !== false
  toggleGuardBtn.textContent = on ? 'Guard: ON' : 'Guard: OFF'
  toggleGuardBtn.style.color = on ? '#6ee7b7' : '#94a3b8'
}

toggleGuardBtn.addEventListener('click', async () => {
  const stored = await chrome.storage.local.get({ guardEnabled: true })
  const next = !(stored.guardEnabled !== false)
  await chrome.storage.local.set({ guardEnabled: next })
  await initGuardToggle()
  const tabs = await chrome.tabs.query({})
  tabs.forEach((t) => {
    if (t.id) {
      chrome.tabs.sendMessage(t.id, { type: 'CYBER_SHIELD_GUARD_TOGGLE', enabled: next }).catch(() => {})
    }
  })
})

copyReplyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(safeReply.textContent || '')
  copyReplyBtn.textContent = 'Copied!'
  setTimeout(() => {
    copyReplyBtn.textContent = 'Copy Safe Reply'
  }, 1500)
})

manualScanBtn.addEventListener('click', () => {
  const val = manualInput.value.trim()
  if (!val) return
  const looksUrl = /^https?:\/\//i.test(val)
  chrome.runtime.sendMessage(
    { type: 'ANALYZE_SCREEN', url: looksUrl ? val : '', text: looksUrl ? '' : val },
    (res) => {
      if (res) renderResult(res)
    }
  )
})

async function initApiSetting() {
  const stored = await chrome.storage.local.get({ apiBase: 'http://127.0.0.1:8000' })
  if (apiBaseInput) apiBaseInput.value = stored.apiBase || 'http://127.0.0.1:8000'
}

if (saveApiBtn && apiBaseInput) {
  saveApiBtn.addEventListener('click', async () => {
    const val = apiBaseInput.value.trim().replace(/\/+$/, '') || 'http://127.0.0.1:8000'
    if (!/^https?:\/\//i.test(val)) return
    await chrome.storage.local.set({ apiBase: val })
    saveApiBtn.textContent = 'Saved ✓'
    setTimeout(() => {
      saveApiBtn.textContent = 'Save'
    }, 1500)
    scanActiveTab()
  })
}

initGuardToggle()
initApiSetting()
scanActiveTab()
