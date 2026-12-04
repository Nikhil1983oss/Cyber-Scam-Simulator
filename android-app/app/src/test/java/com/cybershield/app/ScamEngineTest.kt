package com.cybershield.app

import com.cybershield.app.engine.RiskLevel
import com.cybershield.app.engine.ScamEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ScamEngineTest {

    @Test
    fun detectsBankKycPhishingSms() {
        val res = ScamEngine.analyze(
            "URGENT: Your SBI bank account will be blocked today! Update KYC at http://sbi-kyc-update.xyz/verify and enter OTP."
        )
        assertTrue(res.isDangerous)
        assertTrue(res.riskScore >= 60)
    }

    @Test
    fun detectsUpiQrTrap() {
        val res = ScamEngine.analyze(
            "Buyer sent QR code on WhatsApp. Scan it and enter UPI PIN to receive Rs 4,500."
        )
        assertTrue(res.isDangerous)
        assertTrue(res.donts.any { it.contains("UPI PIN", ignoreCase = true) })
    }

    @Test
    fun detectsGamblingAndBonusAds() {
        val res = ScamEngine.analyze(
            "Best Online Poker Sites for Real Money! Welcome Bonus 300% up to $2,000 + 20% Instant Cash. Standard terms and conditions apply."
        )
        assertTrue(res.isDangerous)
        assertTrue(res.riskScore >= 65)
    }

    @Test
    fun allowsSafeOtpAlert() {
        val res = ScamEngine.analyze(
            "Your OTP for login to SBI NetBanking is 482910. Do NOT share this OTP with anyone."
        )
        assertFalse(res.isDangerous)
        assertEquals(RiskLevel.LOW, res.riskLevel)
    }

    @Test
    fun chatbotHandlesProtocolsAndLiveScans() {
        val (protoReply, protoAnalysis) = ScamEngine.answerBotQuery("UPI QR rules", "Guard")
        assertTrue(protoReply.contains("UPI PIN"))
        assertEquals(null, protoAnalysis)

        val (scanReply, scanAnalysis) = ScamEngine.answerBotQuery(
            "You are under Digital Arrest! Transfer Rs 45,000 on Skype.",
            "Safety Bot"
        )
        assertTrue(scanAnalysis?.isDangerous == true)
        assertTrue(scanReply.contains("DON'T"))
    }
}
