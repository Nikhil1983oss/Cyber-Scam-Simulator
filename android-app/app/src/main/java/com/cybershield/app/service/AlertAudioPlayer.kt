package com.cybershield.app.service

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.cybershield.app.engine.GuardStateStore

object AlertAudioPlayer {

    @Volatile
    private var lastAlertTimeMs: Long = 0L

    fun playDangerAlert(context: Context, force: Boolean = false) {
        if (!GuardStateStore.soundEnabled && !force) return
        val now = System.currentTimeMillis()
        if (!force && now - lastAlertTimeMs < 5000L) return
        lastAlertTimeMs = now

        try {
            val tone = ToneGenerator(AudioManager.STREAM_ALARM, 95)
            tone.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 650)
            android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({
                try {
                    tone.release()
                } catch (_: Exception) {
                }
            }, 800)
        } catch (_: Exception) {
        }

        vibrateWarning(context)
    }

    @Suppress("DEPRECATION")
    private fun vibrateWarning(context: Context) {
        try {
            val effect = VibrationEffect.createWaveform(longArrayOf(0, 200, 100, 250), -1)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                manager?.defaultVibrator?.vibrate(effect)
            } else {
                val vibrator = context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                vibrator?.vibrate(effect)
            }
        } catch (_: Exception) {
        }
    }
}
