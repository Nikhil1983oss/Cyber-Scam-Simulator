(() => {
  const PILL_ID = 'cyber-shield-live-guard-pill'
  const CARD_ID = 'cyber-shield-live-guard-card'
  const STYLE_ID = 'cyber-shield-pulse-styles'
  let liveGuardPaused = false
  let lastFingerprint = ''
  let scanTimer = null
  let latestResult = null
  let switchFlashUntil = 0

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
      @keyframes csGreenPulse {
        0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.75); }
        50% { opacity: 0.35; transform: scale(1.25); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
      }
      @keyframes csRedPulse {
        0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.85); }
        50% { opacity: 0.3; transform: scale(1.3); box-shadow: 0 0 0 8px rgba(244, 63, 94, 0); }
      }
      @keyframes csRedBorderPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.6), 0 10px 28px rgba(0,0,0,0.45); }
        50% { box-shadow: 0 0 0 8px rgba(244, 63, 94, 0), 0 10px 28px rgba(0,0,0,0.45); }
      }
      @keyframes csGreenBorderPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55), 0 10px 28px rgba(0,0,0,0.45); }
        50% { box-shadow: 0 0 0 7px rgba(16, 185, 129, 0), 0 10px 28px rgba(0,0,0,0.45); }
      }
    `
    document.head.appendChild(style)
  }

  function isInViewport(el) {
    const rect = el.getBoundingClientRect()
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom >= 0 &&
      rect.top <= (window.innerHeight || document.documentElement.clientHeight)
    )
  }

  function collectViewportSnapshot() {
    const url = window.location.href
    const rawText = ((document.body && document.body.innerText) || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1400)

    const links = []
    document.querySelectorAll('a[href]').forEach((a) => {
      if (links.length >= 12) return
      if (isInViewport(a) && a.href && /^https?:/i.test(a.href)) {
        links.push(a.href)
      }
    })

    const images = []
    document.querySelectorAll('img, iframe').forEach((el) => {
      if (images.length >= 10) return
      if (isInViewport(el)) {
        const meta = [el.alt || '', el.title || '', el.getAttribute('aria-label') || '', el.src || '']
          .filter(Boolean)
          .join(' ')
        if (meta) images.push(meta.slice(0, 180))
      }
    })

    return { url, text: rawText, links, images }
  }

  function ensureLivePill() {
    ensureStyles()
    let pill = document.getElementById(PILL_ID)
    if (pill) return pill

    pill = document.createElement('button')
    pill.id = PILL_ID
    pill.type = 'button'
    pill.style.cssText = [
      'position:fixed',
      'bottom:16px',
      'right:16px',
      'z-index:2147483647',
      'display:flex',
      'align-items:center',
      'gap:8px',
      'padding:8px 13px',
      'border-radius:999px',
      'background:#090f1d',
      'color:#6ee7b7',
      'border:1.5px solid #10b981',
      'box-shadow:0 10px 28px rgba(0,0,0,0.45)',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:12px',
      'font-weight:700',
      'cursor:pointer',
    ].join(';')

    const dot = document.createElement('span')
    dot.dataset.role = 'led'
    dot.style.cssText = [
      'width:9px',
      'height:9px',
      'border-radius:50%',
      'background:#10b981',
      'display:inline-block',
      'flex-shrink:0',
      'animation:csGreenPulse 1.1s infinite',
    ].join(';')

    const label = document.createElement('span')
    label.dataset.role = 'label'
    label.textContent = 'Cyber Shield: Live'

    const hideBtn = document.createElement('span')
    hideBtn.textContent = '✕'
    hideBtn.title = 'Turn off floating guard'
    hideBtn.style.cssText = 'margin-left:4px;color:#94a3b8;font-size:11px;padding:0 3px;'
    hideBtn.onclick = async (e) => {
      e.stopPropagation()
      liveGuardPaused = true
      await chrome.storage.local.set({ guardEnabled: false })
      removeOverlay()
    }

    pill.appendChild(dot)
    pill.appendChild(label)
    pill.appendChild(hideBtn)
    pill.onclick = () => {
      if (latestResult) showFloatingCard(latestResult, true)
    }
    document.body.appendChild(pill)
    return pill
  }

  function removeOverlay() {
    const pill = document.getElementById(PILL_ID)
    if (pill) pill.remove()
    const card = document.getElementById(CARD_ID)
    if (card) card.remove()
  }

  function updatePill(result) {
    if (liveGuardPaused) {
      removeOverlay()
      return
    }
    const pill = ensureLivePill()
    const dot = pill.querySelector('[data-role="led"]')
    const label = pill.querySelector('[data-role="label"]')
    const appJustSwitched = Date.now() < switchFlashUntil

    if (result && result.risk_score >= 60) {
      pill.style.borderColor = '#f43f5e'
      pill.style.color = '#fda4af'
      pill.style.animation = 'csRedBorderPulse 1s infinite'
      dot.style.background = '#f43f5e'
      dot.style.animation = 'csRedPulse 0.8s infinite'
      label.textContent = `DANGER ${result.risk_score}/100`
      return
    }

    if (result && result.risk_score >= 30) {
      pill.style.borderColor = '#f59e0b'
      pill.style.color = '#fcd34d'
      pill.style.animation = appJustSwitched ? 'csGreenBorderPulse 0.9s infinite' : 'none'
      dot.style.background = appJustSwitched ? '#10b981' : '#f59e0b'
      dot.style.animation = 'csGreenPulse 1s infinite'
      label.textContent = appJustSwitched
        ? 'Switched App • Scanning...'
        : `Caution (${result.risk_score}/100)`
      return
    }

    pill.style.borderColor = '#10b981'
    pill.style.color = '#6ee7b7'
    pill.style.animation = appJustSwitched ? 'csGreenBorderPulse 0.9s infinite' : 'none'
    dot.style.background = '#10b981'
    dot.style.animation = appJustSwitched ? 'csGreenPulse 0.55s infinite' : 'csGreenPulse 1.6s infinite'
    label.textContent = appJustSwitched
      ? 'Switched App • Safe'
      : `Screen Safe (${result ? result.risk_score : 0}/100)`
  }

  function showFloatingCard(result, forceOpen = false) {
    if (!forceOpen && result.risk_score < 60) return
    const existing = document.getElementById(CARD_ID)
    if (existing) existing.remove()

    const card = document.createElement('div')
    card.id = CARD_ID
    card.style.cssText = [
      'position:fixed',
      'bottom:58px',
      'right:16px',
      'z-index:2147483647',
      'width:330px',
      'background:#090f1d',
      'color:#f8fafc',
      `border:2px solid ${result.risk_score >= 60 ? '#f43f5e' : result.risk_score >= 30 ? '#f59e0b' : '#10b981'}`,
      'border-radius:14px',
      'padding:14px 16px',
      'box-shadow:0 18px 40px rgba(0,0,0,0.6)',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:12px',
      'line-height:1.45',
    ].join(';')

    const head = document.createElement('div')
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:6px;'
    const titleSpan = document.createElement('span')
    titleSpan.style.color = result.risk_score >= 60 ? '#fda4af' : result.risk_score >= 30 ? '#fcd34d' : '#6ee7b7'
    const tagText = result.targets?.length ? ` (${result.targets.join(', ')})` : ''
    titleSpan.textContent = `Cyber Shield Live • ${result.risk_score}/100${tagText}`

    const closeBtn = document.createElement('button')
    closeBtn.textContent = '✕'
    closeBtn.style.cssText = 'background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;'
    closeBtn.onclick = () => card.remove()

    head.appendChild(titleSpan)
    head.appendChild(closeBtn)

    const reason = document.createElement('div')
    reason.style.cssText = 'color:#e2e8f0;margin-bottom:8px;'
    reason.textContent = (result.reasons && result.reasons[0]) || 'Live screen check complete.'

    const replyBox = document.createElement('div')
    replyBox.style.cssText = 'background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px;color:#6ee7b7;font-size:11px;margin-bottom:8px;'
    replyBox.textContent = `Safe Reply: "${result.safe_reply}"`

    const actions = document.createElement('div')
    actions.style.cssText = 'display:flex;gap:8px;'

    const copyBtn = document.createElement('button')
    copyBtn.textContent = 'Copy Safe Reply'
    copyBtn.style.cssText = 'flex:1;background:#22d3ee;color:#020617;border:none;border-radius:8px;padding:6px 8px;font-weight:700;font-size:11px;cursor:pointer;'
    copyBtn.onclick = async () => {
      await navigator.clipboard.writeText(result.safe_reply || '')
      copyBtn.textContent = 'Copied!'
      setTimeout(() => { copyBtn.textContent = 'Copy Safe Reply' }, 1400)
    }

    const pauseBtn = document.createElement('button')
    pauseBtn.textContent = liveGuardPaused ? 'Resume' : 'Pause'
    pauseBtn.style.cssText = 'background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-weight:600;font-size:11px;cursor:pointer;'
    pauseBtn.onclick = () => {
      liveGuardPaused = !liveGuardPaused
      pauseBtn.textContent = liveGuardPaused ? 'Resume' : 'Pause'
      updatePill(result)
    }

    actions.appendChild(copyBtn)
    actions.appendChild(pauseBtn)
    card.appendChild(head)
    card.appendChild(reason)
    card.appendChild(replyBox)
    card.appendChild(actions)
    document.body.appendChild(card)
  }

  function triggerAppSwitchPulse() {
    if (liveGuardPaused) return
    switchFlashUntil = Date.now() + 2600
    updatePill(latestResult)
    setTimeout(() => {
      if (!liveGuardPaused) updatePill(latestResult)
    }, 2700)
  }

  function runLiveScan(force = false) {
    if (liveGuardPaused) return
    const url = window.location.href
    if (/^https?:\/\/(localhost|127\.0\.0\.1):5173/i.test(url)) return
    if (/^https?:\/\/(www\.)?(google\.|bing\.com|duckduckgo\.com)\/search/i.test(url)) {
      const safeSearchResult = {
        risk_score: 0,
        risk_level: 'low',
        reasons: ['Search results page — open a site to scan it directly.'],
        safe_reply: 'Always verify the domain after clicking a search result.',
      }
      latestResult = safeSearchResult
      updatePill(safeSearchResult)
      return
    }

    const snap = collectViewportSnapshot()
    const fingerprint = `${snap.url}|${snap.links.join(',')}|${snap.images.length}|${snap.text.slice(0, 220)}`
    if (!force && fingerprint === lastFingerprint) return
    lastFingerprint = fingerprint

    chrome.runtime.sendMessage({ type: 'ANALYZE_SCREEN', ...snap }, (result) => {
      if (chrome.runtime.lastError || !result) return
      latestResult = result
      updatePill(result)
      if (result.risk_score >= 60) {
        showFloatingCard(result, false)
      }
    })
  }

  function scheduleScan(delayMs = 700, force = false) {
    if (scanTimer) clearTimeout(scanTimer)
    scanTimer = setTimeout(() => runLiveScan(force), delayMs)
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'GET_SCREEN_SNAPSHOT') {
      sendResponse(collectViewportSnapshot())
      return false
    }
    if (msg.type === 'CYBER_SHIELD_SHOW_BANNER' && msg.result) {
      latestResult = msg.result
      updatePill(msg.result)
      showFloatingCard(msg.result, true)
    }
    if (msg.type === 'CYBER_SHIELD_GUARD_TOGGLE') {
      liveGuardPaused = !msg.enabled
      if (liveGuardPaused) {
        removeOverlay()
      } else {
        triggerAppSwitchPulse()
        scheduleScan(150, true)
      }
    }
    return false
  })

  // Green pulse when user switches back to this tab / web app
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.guardEnabled) {
      liveGuardPaused = changes.guardEnabled.newValue === false
      if (liveGuardPaused) {
        removeOverlay()
      } else {
        triggerAppSwitchPulse()
        scheduleScan(150, true)
      }
    }
  })

  document.addEventListener('visibilitychange', () => {
    if (!liveGuardPaused && document.visibilityState === 'visible') {
      triggerAppSwitchPulse()
      scheduleScan(250, true)
    }
  })
  window.addEventListener('focus', () => {
    if (liveGuardPaused) return
    triggerAppSwitchPulse()
    scheduleScan(250, true)
  })

  window.addEventListener('scroll', () => scheduleScan(650), { passive: true })
  window.addEventListener('popstate', () => {
    triggerAppSwitchPulse()
    scheduleScan(400, true)
  })
  document.addEventListener('click', () => scheduleScan(900), true)

  if (document.body) {
    chrome.storage.local.get({ guardEnabled: true }, (stored) => {
      if (stored.guardEnabled === false) {
        liveGuardPaused = true
        removeOverlay()
        return
      }
      const observer = new MutationObserver(() => scheduleScan(1000))
      observer.observe(document.body, { childList: true, subtree: true })
      triggerAppSwitchPulse()
      scheduleScan(800, true)
    })
  }
})();
