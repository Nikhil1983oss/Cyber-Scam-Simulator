package com.cybershield.app.service

import android.accessibilityservice.AccessibilityService
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import androidx.core.app.NotificationCompat
import com.cybershield.app.MainActivity
import com.cybershield.app.engine.GuardStateStore
import com.cybershield.app.engine.ScanAnalysis
import com.cybershield.app.engine.ScamEngine

class ScreenGuardAccessibilityService : AccessibilityService() {

    private var lastAnalyzedFingerprint: String = ""
    private var lastScanTimeMs: Long = 0L

    override fun onServiceConnected() {
        super.onServiceConnected()
        GuardStateStore.init(this)
        ensureNotificationChannel()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (!GuardStateStore.protectionEnabled) return
        val pkg = event?.packageName?.toString() ?: return
        if (pkg == packageName || pkg == "com.android.systemui") return

        if (event.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            GuardStateStore.recordAppSwitch(pkg)
        }

        val now = System.currentTimeMillis()
        if (now - lastScanTimeMs < 900L) return
        lastScanTimeMs = now

        val root = rootInActiveWindow ?: return
        val buffer = StringBuilder()
        collectVisibleText(root, buffer, depth = 0)
        val screenText = buffer.toString().trim()
        if (screenText.length < 15) return

        val fingerprint = "$pkg:${screenText.take(240)}"
        if (fingerprint == lastAnalyzedFingerprint) return
        lastAnalyzedFingerprint = fingerprint

        val analysis = ScamEngine.analyze(screenText)
        GuardStateStore.recordScreenAnalysis(pkg, analysis)

        if (analysis.isDangerous) {
            AlertAudioPlayer.playDangerAlert(this)
            postThreatNotification(pkg, analysis)
        }
    }

    override fun onInterrupt() {
        // Required override for AccessibilityService
    }

    private fun collectVisibleText(
        node: AccessibilityNodeInfo?,
        out: StringBuilder,
        depth: Int
    ) {
        if (node == null || depth > 14 || out.length > 1800) return
        // Privacy guard: never read password input fields
        if (node.isPassword) return

        val txt = node.text?.toString()?.trim()
        if (!txt.isNullOrEmpty()) {
            out.append(txt).append(' ')
        }
        val desc = node.contentDescription?.toString()?.trim()
        if (!desc.isNullOrEmpty() && desc != txt) {
            out.append(desc).append(' ')
        }

        for (i in 0 until node.childCount) {
            collectVisibleText(node.getChild(i), out, depth + 1)
        }
    }

    private fun ensureNotificationChannel() {
        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Cyber Shield Threat Alerts",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Alerts when suspicious scams, links, or ads appear on screen."
        }
        manager.createNotificationChannel(channel)
    }

    private fun postThreatNotification(pkg: String, analysis: ScanAnalysis) {
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            1001,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle(analysis.headline)
            .setContentText("Detected in $pkg: ${analysis.clues.firstOrNull() ?: ""}")
            .setStyle(
                NotificationCompat.BigTextStyle().bigText(
                    "${analysis.clues.firstOrNull() ?: ""}\nDON'T: ${analysis.donts.firstOrNull() ?: ""}"
                )
            )
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(2026, notification)
    }

    companion object {
        private const val CHANNEL_ID = "cyber_shield_alerts"
    }
}
