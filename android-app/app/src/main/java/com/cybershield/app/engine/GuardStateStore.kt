package com.cybershield.app.engine

import android.content.Context
import android.provider.Settings
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.CopyOnWriteArrayList

data class ScreenAlertEntry(
    val timestamp: String,
    val appPackage: String,
    val analysis: ScanAnalysis
)

object GuardStateStore {

    interface Listener {
        fun onGuardStateChanged()
    }

    private const val PREFS_NAME = "cyber_shield_prefs"
    private const val KEY_PROTECTION_ON = "protection_enabled"
    private const val KEY_SOUND_ON = "sound_enabled"

    private val listeners = CopyOnWriteArrayList<Listener>()

    @Volatile
    var protectionEnabled: Boolean = true

    @Volatile
    var soundEnabled: Boolean = true

    @Volatile
    var activeAppPackage: String = "Waiting for Screen Guard..."

    @Volatile
    var appSwitchedAtMs: Long = 0L

    @Volatile
    var latestAnalysis: ScanAnalysis = ScamEngine.analyze("")

    private val _history = mutableListOf<ScreenAlertEntry>()

    fun init(context: Context) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        protectionEnabled = prefs.getBoolean(KEY_PROTECTION_ON, true)
        soundEnabled = prefs.getBoolean(KEY_SOUND_ON, true)
    }

    fun setProtectionEnabled(context: Context, enabled: Boolean) {
        protectionEnabled = enabled
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_PROTECTION_ON, enabled)
            .apply()
        notifyListeners()
    }

    fun setSoundEnabled(context: Context, enabled: Boolean) {
        soundEnabled = enabled
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_SOUND_ON, enabled)
            .apply()
        notifyListeners()
    }

    fun addListener(listener: Listener) {
        listeners.addIfAbsent(listener)
    }

    fun removeListener(listener: Listener) {
        listeners.remove(listener)
    }

    fun recordAppSwitch(pkg: String) {
        if (pkg != activeAppPackage) {
            activeAppPackage = pkg
            appSwitchedAtMs = System.currentTimeMillis()
            notifyListeners()
        }
    }

    fun recordScreenAnalysis(pkg: String, analysis: ScanAnalysis) {
        activeAppPackage = pkg
        latestAnalysis = analysis
        if (analysis.riskScore >= 30) {
            val timeStr = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date())
            synchronized(_history) {
                _history.add(0, ScreenAlertEntry(timeStr, pkg, analysis))
                if (_history.size > 15) {
                    _history.removeAt(_history.lastIndex)
                }
            }
        }
        notifyListeners()
    }

    fun getHistory(): List<ScreenAlertEntry> = synchronized(_history) { _history.toList() }

    fun isAccessibilityEnabled(context: Context): Boolean {
        val expected = "${context.packageName}/com.cybershield.app.service.ScreenGuardAccessibilityService"
        val enabledServices = Settings.Secure.getString(
            context.contentResolver,
            Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
        ) ?: return false
        return enabledServices.split(':').any { it.equals(expected, ignoreCase = true) }
    }

    private fun notifyListeners() {
        listeners.forEach { it.onGuardStateChanged() }
    }
}
