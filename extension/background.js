const DEFAULT_API_BASE = 'http://127.0.0.1:8000'

async function getApiBase() {
  try {
    const stored = await chrome.storage.local.get({ apiBase: DEFAULT_API_BASE })
    const raw = (stored.apiBase || DEFAULT_API_BASE).trim().replace(/\/+$/, '')
    return /^https?:\/\//i.test(raw) ? raw : DEFAULT_API_BASE
  } catch {
    return DEFAULT_API_BASE
  }
}

function localAssess({ url = '', text = '', links = [], images = [] }) {
  const linkBlob = (links || []).join(' ')
  const imageBlob = (images || []).join(' ')
  const combined = `${url} ${text} ${linkBlob} ${imageBlob}`.toLowerCase()

  let score = 0
  const reasons = []
  const targets = []

  if (/\.(xyz|top|click|tk|buzz|support|online|site|shop|icu|cfd)(\/|$|\?)/i.test(url)) {
    score += 38
    reasons.push('Current website uses a high-risk domain (.xyz / .top / .click / .online)')
    targets.push('Website')
  }
  if (/(amaz0n|paypa1|sb1|hdfcbankk|ic1ci|fl1pkart|g00gle|sbi-kyc-update|indiapost-track|hdfc-rewards-redeem|wa-security-check|paytm-limit-boost)/i.test(combined)) {
    score += 65
    reasons.push('Typosquatting or known blacklisted phishing domain detected')
    targets.push('Website/Link')
  }
  if (/[\w.-]+\.(?:apk|exe|zip|msi|bat|scr)(?:$|[?#\s])/i.test(combined)) {
    score += 36
    reasons.push('Potentially harmful executable/archive download (.apk/.exe/.zip) detected')
    targets.push('Download')
  }
  if (/^http:\/\//i.test(url) && !/localhost|127\.0\.0\.1/.test(url)) {
    score += 20
    reasons.push('Unencrypted HTTP website connection')
    targets.push('Website')
  }
  if (/\.(xyz|top|click|tk|buzz|online|site)(\/|$|\?)/i.test(linkBlob) || /(bit\.ly|tinyurl\.com|rb\.gy|cutt\.ly|rebrand\.ly|tiny\.cc|t\.co)/i.test(linkBlob)) {
    score += 32
    reasons.push('Suspicious or shortened link visible on screen while scrolling')
    targets.push('Link')
  }
  if (/(qr|scan.*pay|phonepe.*qr|gpay.*qr)/i.test(imageBlob) && /(receive|refund|cashback|olx|paise|upi pin)/i.test(combined)) {
    score += 36
    reasons.push('Suspicious QR code / payment photo combined with receive-money claim')
    targets.push('Photo/QR')
  } else if (/(lottery|winner|lucky draw|free iphone|urgent kyc)/i.test(imageBlob)) {
    score += 28
    reasons.push('Suspicious prize or KYC lure detected in visible image/banner')
    targets.push('Photo')
  }
  if (/(kyc|account.*block|suspended|urgent|turant|band ho jayega)/i.test(combined)) {
    score += 24
    reasons.push('Urgency or KYC suspension threat detected on screen')
    targets.push('Text')
  }
  if (/(scan.*qr.*receive|upi pin.*receive|enter.*cvv|share.*otp)/i.test(combined)) {
    if (!/(do not share|never share)/i.test(combined)) {
      score += 34
      reasons.push('Dangerous request for UPI PIN, QR scan, CVV, or OTP')
      targets.push('Text')
    }
  }
  if (/(anydesk|teamviewer|rustdesk|digital arrest|registration fee|vip task)/i.test(combined)) {
    score += 35
    reasons.push('Remote-access app, Digital Arrest, or upfront fee trap detected')
    targets.push('Text')
  }
  if (/(online poker|real money|casino|betting|jackpot|sportsbook|teen patti|aviator)/i.test(combined)) {
    score += 35
    reasons.push('Real-money gambling / poker / betting site or ad detected')
    targets.push('Site/Ad')
  }
  if (/(welcome bonus|instant cash|million guaranteed|\d{2,3}%\s*up to\s*[\$₹]|play now.*bonus|standard terms and conditions apply)/i.test(combined)) {
    score += 34
    reasons.push('Aggressive bonus/cash ad banner & fine-print wagering T&C detected')
    targets.push('Ad/Terms')
  }

  score = Math.min(100, score)
  const level = score >= 80 ? 'very_high' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low'
  if (reasons.length === 0) {
    reasons.push('No scam site, link, or photo signatures detected in your current view.')
  }

  return {
    risk_score: score,
    risk_level: level,
    is_fraud: score >= 60,
    targets: [...new Set(targets)],
    reasons,
    safe_reply:
      score >= 60
        ? 'I never share OTP, CVV, or UPI PIN, never scan QR codes to receive money, and only verify through official apps.'
        : 'Looks safe in current view — always double-check official domains before entering personal info.',
    dos:
      score >= 60
        ? ['Open your official bank/govt app directly.', 'Report suspicious messages on 1930 or cybercrime.gov.in.']
        : ['Verify HTTPS and official domain spelling.', 'Keep 2FA enabled on important accounts.'],
    donts:
      score >= 60
        ? ['Do NOT click links, scan QR photos, or enter OTP/UPI PIN here.', 'Do NOT install AnyDesk/TeamViewer or pay small fees.']
        : ['Do NOT share OTPs or PINs with anyone.', 'Do NOT forward unverified links.'],
    source: 'local_guard',
  }
}

async function analyzeWithBackendOrLocal({ url = '', text = '', links = [], images = [] }) {
  const localResult = localAssess({ url, text, links, images })
  const apiBase = await getApiBase()

  try {
    let urlResult = null
    let msgResult = null

    if (url && /^https?:\/\//i.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(url)) {
      const res = await fetch(`${apiBase}/api/detection/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      if (res.ok) urlResult = await res.json()
    }

    const screenPayload = [text, links.slice(0, 5).join(' '), images.slice(0, 4).join(' ')]
      .filter(Boolean)
      .join(' ')
      .trim()

    if (screenPayload.length >= 10) {
      const res = await fetch(`${apiBase}/api/detection/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: screenPayload.slice(0, 2000), channel: 'browser_live' }),
      })
      if (res.ok) msgResult = await res.json()
    }

    if (urlResult || msgResult) {
      const aiScore = Math.max(urlResult?.risk_score || 0, msgResult?.risk_score || 0)
      const score = Math.max(aiScore, localResult.risk_score)
      const primary = (msgResult?.risk_score || 0) >= (urlResult?.risk_score || 0) ? msgResult : urlResult
      const reasons = [
        ...(urlResult?.indicators || []).map((i) => i.en),
        ...(msgResult?.indicators || []).map((i) => i.en),
        ...localResult.reasons,
      ]
      const uniqueReasons = [...new Set(reasons.filter(Boolean))].slice(0, 4)

      return {
        risk_score: score,
        risk_level: score >= 80 ? 'very_high' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low',
        is_fraud: score >= 60,
        targets: localResult.targets,
        reasons: uniqueReasons,
        safe_reply: localResult.safe_reply,
        dos: (primary?.dos || []).map((d) => d.en),
        donts: (primary?.donts || []).map((d) => d.en),
        source: 'cyber_shield_ai',
        apiBase,
      }
    }
  } catch {
    // Backend offline — seamlessly use local heuristic guard
  }

  return localResult
}

function updateBadge(tabId, score) {
  if (!tabId) return
  const text = score >= 60 ? 'SCAM' : score >= 30 ? 'WARN' : 'SAFE'
  const color = score >= 60 ? '#e11d48' : score >= 30 ? '#d97706' : '#059669'
  chrome.action.setBadgeText({ tabId, text })
  chrome.action.setBadgeBackgroundColor({ tabId, color })
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'cyber-shield-check',
    title: 'Check with Cyber Shield (Fraud or Safe?)',
    contexts: ['selection', 'link', 'image'],
  })
})

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'cyber-shield-check') return
  const targetUrl = info.linkUrl || tab?.url || ''
  const targetText = info.selectionText || ''
  const targetImages = info.srcUrl ? [info.srcUrl] : []
  const result = await analyzeWithBackendOrLocal({
    url: targetUrl,
    text: targetText,
    images: targetImages,
  })
  await chrome.storage.local.set({ lastScreenScan: result })
  if (tab?.id) {
    updateBadge(tab.id, result.risk_score)
    chrome.tabs.sendMessage(tab.id, { type: 'CYBER_SHIELD_SHOW_BANNER', result }).catch(() => {})
  }
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ANALYZE_SCREEN') {
    analyzeWithBackendOrLocal({
      url: message.url,
      text: message.text,
      links: message.links || [],
      images: message.images || [],
    }).then(async (result) => {
      await chrome.storage.local.set({ lastScreenScan: result })
      if (sender.tab?.id) {
        updateBadge(sender.tab.id, result.risk_score)
      }
      sendResponse(result)
    })
    return true
  }
  return false
})
