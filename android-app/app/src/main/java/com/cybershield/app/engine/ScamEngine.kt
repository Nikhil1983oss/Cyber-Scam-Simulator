package com.cybershield.app.engine

import java.util.Locale

enum class RiskLevel(val label: String) {
    LOW("Low Risk"),
    MEDIUM("Medium Risk"),
    HIGH("High Risk"),
    VERY_HIGH("Very High Risk")
}

data class ScanAnalysis(
    val riskScore: Int,
    val riskLevel: RiskLevel,
    val isDangerous: Boolean,
    val headline: String,
    val clues: List<String>,
    val dos: List<String>,
    val donts: List<String>,
    val safeReply: String
)

object ScamEngine {

    private val PROTECTIVE_OTP_REGEX = Regex(
        "(do not share|never share|don't share|mat batayein|साझा न करें).{0,40}(otp|pin|code)",
        RegexOption.IGNORE_CASE
    )

    private val URL_REGEX = Regex("(https?://|www\\.)\\S+", RegexOption.IGNORE_CASE)

    fun analyze(rawInput: String): ScanAnalysis {
        val text = rawInput.trim()
        if (text.isEmpty()) {
            return ScanAnalysis(
                riskScore = 0,
                riskLevel = RiskLevel.LOW,
                isDangerous = false,
                headline = "Ready to inspect messages, links, or screen text.",
                clues = listOf("Paste any SMS, WhatsApp forward, URL, or ad to scan."),
                dos = listOf("Verify unexpected requests on official bank or government apps."),
                donts = listOf("Never share OTP, CVV, or UPI PIN with anyone."),
                safeReply = "Always verify via official apps before acting."
            )
        }

        val lower = text.lowercase(Locale.ROOT)
        var score = 0
        val clues = mutableListOf<String>()
        val categories = mutableSetOf<String>()

        val isProtectiveOtp = PROTECTIVE_OTP_REGEX.containsMatchIn(text)

        if (Regex("\\b(urgent|immediately|today|tonight|blocked|suspended|freeze|turant|band ho jayega)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 24
            categories.add("urgency")
            clues.add("Urgency or fear tactic threatening account suspension or closure.")
        }

        if (Regex("\\b(kyc|pan card|aadhaar|netbanking|electricity|bijli|fastag|customs|trai|cbi)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 22
            categories.add("impersonation")
            clues.add("Unverified KYC, utility bill, or government/authority impersonation claim.")
        }

        if (Regex("(qr|upi pin|mpin|collect request|receive.{0,20}money|refund.{0,20}pin|क्यूआर|ओटीपी बताएं)", RegexOption.IGNORE_CASE).containsMatchIn(text) && !isProtectiveOtp) {
            score += 34
            categories.add("upi")
            clues.add("UPI trap: entering UPI PIN or scanning a QR code always sends money OUT.")
        }

        if (Regex("\\b(share|send|enter|batayein|bhejein)\\b.{0,30}\\b(otp|cvv|pin|password|card number)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text) && !isProtectiveOtp) {
            score += 30
            categories.add("otp")
            clues.add("Requests sensitive credentials (OTP, CVV, PIN, or password).")
        }

        if (Regex("\\b(anydesk|teamviewer|quicksupport|rustdesk|apk)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 62
            categories.add("remote")
            clues.add("Asks to install remote screen-sharing app (AnyDesk/TeamViewer) or APK.")
        }

        if (Regex("\\b(digital arrest|fedex|skype|clearance bond|illegal parcel)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 72
            categories.add("digital_arrest")
            clues.add("Fake 'Digital Arrest' or customs seizure intimidation — 100% scam.")
        }

        if (Regex("\\b(work from home|liking youtube|telegram task|registration fee|laptop.*deposit|vip task|lottery|won rs)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 30
            categories.add("job_lottery")
            clues.add("Upfront job/task fee or fake lottery prize lure.")
        }

        if (Regex("\\b(online poker|poker sites|real money|casino|betting|jackpot|teen patti|rummy|aviator)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 36
            categories.add("gambling")
            clues.add("Real-money gambling, online poker, casino, or betting promotion detected.")
        }

        if (Regex("\\b(welcome bonus|instant cash|million guaranteed|\\d{2,3}%\\s*up to\\s*[\\$₹]|standard terms and conditions apply)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)) {
            score += 34
            categories.add("gambling")
            clues.add("Aggressive bonus/cash ad banner ('300% bonus', 'instant cash') or fine-print wagering trap.")
        }

        // Check embedded or direct URLs statically
        val urls = URL_REGEX.findAll(text).map { it.value }.toList()
        if (urls.isNotEmpty()) {
            for (u in urls.take(3)) {
                val uLower = u.lowercase(Locale.ROOT)
                if (Regex("\\.(xyz|top|click|tk|buzz|support)(/|$|\\?)").containsMatchIn(uLower)) {
                    score += 34
                    categories.add("url")
                    clues.add("High-risk phishing domain extension (.xyz/.top/.click) in link.")
                } else if (Regex("(bit\\.ly|tinyurl\\.com|rb\\.gy|cutt\\.ly)").containsMatchIn(uLower)) {
                    score += 26
                    categories.add("url")
                    clues.add("Shortened URL hides true destination website.")
                } else if (uLower.startsWith("http://") && !Regex("(sbi\\.co\\.in|uidai\\.gov\\.in|cybercrime\\.gov\\.in)").containsMatchIn(uLower)) {
                    score += 18
                    categories.add("url")
                    clues.add("Unencrypted HTTP link without HTTPS.")
                }
            }
        }

        if (isProtectiveOtp && categories.isEmpty()) {
            score = minOf(score, 20)
        }

        val finalScore = score.coerceIn(0, 100)
        val level = when {
            finalScore >= 80 -> RiskLevel.VERY_HIGH
            finalScore >= 60 -> RiskLevel.HIGH
            finalScore >= 30 -> RiskLevel.MEDIUM
            else -> RiskLevel.LOW
        }

        if (clues.isEmpty()) {
            clues.add("No major scam patterns or malicious link traits detected.")
        }

        val dos = mutableListOf<String>()
        val donts = mutableListOf<String>()

        if (finalScore >= 60) {
            dos.add("Verify only inside your official bank, courier, or government app.")
            dos.add("Call 1930 immediately or report at cybercrime.gov.in if money/data was shared.")
            donts.add("Do NOT click links, scan QR codes, or enter UPI PIN / OTP / CVV.")
            donts.add("Do NOT install AnyDesk/TeamViewer or pay upfront fees/deposits.")
        } else if (finalScore >= 30) {
            dos.add("Check the sender domain and official helpline independently.")
            donts.add("Do NOT rush to pay or enter personal details before verifying.")
        } else {
            dos.add("Keep 2-factor authentication enabled on banking and social apps.")
            donts.add("Never share OTPs or UPI PINs with anyone, even support staff.")
        }

        if (categories.contains("gambling")) {
            dos.add("Verify licensing and read full withdrawal/wagering terms before any deposit.")
            donts.add("Do NOT fall for '300% Welcome Bonus' or 'Instant Cash' gambling ads.")
        }

        val headline = when (level) {
            RiskLevel.VERY_HIGH -> "DANGER: Very High Fraud Risk ($finalScore/100)"
            RiskLevel.HIGH -> "WARNING: High Scam Likelihood ($finalScore/100)"
            RiskLevel.MEDIUM -> "CAUTION: Suspicious Signals Found ($finalScore/100)"
            RiskLevel.LOW -> "SAFE / Low Risk ($finalScore/100)"
        }

        val safeReply = if (finalScore >= 60) {
            "I never share OTP, CVV, or UPI PIN, never scan QR codes to receive money, and only verify through official apps."
        } else {
            "Looks safe so far — always verify official app domains before sharing personal info."
        }

        return ScanAnalysis(
            riskScore = finalScore,
            riskLevel = level,
            isDangerous = finalScore >= 60,
            headline = headline,
            clues = clues.distinct(),
            dos = dos.distinct(),
            donts = donts.distinct(),
            safeReply = safeReply
        )
    }

    fun answerBotQuery(query: String, currentScreenName: String): Pair<String, ScanAnalysis?> {
        val trimmed = query.trim()
        val lower = trimmed.lowercase(Locale.ROOT)
        val looksLikeLiveMessage = URL_REGEX.containsMatchIn(trimmed) ||
            Regex("(rs\\.?\\s*\\d|\\$\\d|transfer|blocked|click|scan|otp|cvv|pin\\s*daal)", RegexOption.IGNORE_CASE)
                .containsMatchIn(trimmed) && !lower.contains("protocol") && !lower.contains("rule")

        if (looksLikeLiveMessage) {
            val analysis = analyze(trimmed)
            val reply = buildString {
                appendLine(analysis.headline)
                appendLine("• Finding: ${analysis.clues.firstOrNull() ?: ""}")
                appendLine("• DO: ${analysis.dos.firstOrNull() ?: ""}")
                appendLine("• DON'T: ${analysis.donts.firstOrNull() ?: ""}")
                if (analysis.isDangerous) {
                    append("• Safe Reply: \"${analysis.safeReply}\"")
                }
            }
            return reply to analysis
        }

        return when {
            lower.contains("screen") || lower.contains("where am i") -> {
                "Screen Assistant ($currentScreenName):\n" +
                    "• Enable Screen Guard in the Guard tab so Cyber Shield scans WhatsApp, SMS, and Chrome in the background.\n" +
                    "• If anything dangerous appears on your phone screen, Cyber Shield sounds an alarm and shows what to do." to null
            }
            lower.contains("upi") || lower.contains("qr") -> {
                "UPI & QR Safety Protocol:\n" +
                    "• DO: Check your actual bank balance inside your official bank app.\n" +
                    "• DON'T: Never scan a QR code or enter your UPI PIN to RECEIVE money or refunds." to null
            }
            lower.contains("kyc") || lower.contains("link") -> {
                "KYC & Phishing Link Protocol:\n" +
                    "• DO: Open your official bank app directly to check KYC status.\n" +
                    "• DON'T: Never tap .xyz, .top, or shortened links in SMS asking for CVV/OTP." to null
            }
            lower.contains("arrest") || lower.contains("police") || lower.contains("customs") -> {
                "Digital Arrest Safety Protocol:\n" +
                    "• DO: Hang up immediately, tell your family, and report at 1930.\n" +
                    "• DON'T: Police/CBI/Customs NEVER arrest over WhatsApp/Skype video calls." to null
            }
            lower.contains("anydesk") || lower.contains("teamviewer") || lower.contains("remote") -> {
                "Remote-Access Safety Protocol:\n" +
                    "• DO: Uninstall AnyDesk/TeamViewer immediately if a stranger told you to install it.\n" +
                    "• DON'T: Never share the 9-digit screen code or open bank apps while sharing screen." to null
            }
            lower.contains("1930") || lower.contains("emergency") || lower.contains("scammed") -> {
                "1930 Golden Hour Emergency Protocol:\n" +
                    "1. Call 1930 immediately (within 15–60 mins) to freeze stolen funds.\n" +
                    "2. Report at cybercrime.gov.in with screenshots & UTR ID.\n" +
                    "3. Block cards/UPI inside your bank app." to null
            }
            else -> {
                val analysis = analyze(trimmed)
                val reply = buildString {
                    appendLine(analysis.headline)
                    appendLine("• Finding: ${analysis.clues.firstOrNull() ?: ""}")
                    appendLine("• DO: ${analysis.dos.firstOrNull() ?: ""}")
                    appendLine("• DON'T: ${analysis.donts.firstOrNull() ?: ""}")
                    if (analysis.isDangerous) {
                        append("• Safe Reply: \"${analysis.safeReply}\"")
                    }
                }
                reply to analysis
            }
        }
    }
}
