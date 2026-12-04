package com.cybershield.app

import android.Manifest
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.cybershield.app.databinding.ActivityMainBinding
import com.cybershield.app.engine.GuardStateStore
import com.cybershield.app.ui.ChatbotFragment
import com.cybershield.app.ui.DetectorFragment
import com.cybershield.app.ui.GuardFragment
import com.cybershield.app.ui.SimulatorFragment

class MainActivity : AppCompatActivity(), GuardStateStore.Listener {

    private lateinit var binding: ActivityMainBinding
    private val pulseHandler = Handler(Looper.getMainLooper())
    private var pulsePhase = false

    private val pulseRunnable = object : Runnable {
        override fun run() {
            pulsePhase = !pulsePhase
            updateHeaderPulse()
            val delay = if (GuardStateStore.latestAnalysis.isDangerous) 320L else 700L
            pulseHandler.postDelayed(this, delay)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        GuardStateStore.init(this)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED
            ) {
                ActivityCompat.requestPermissions(
                    this,
                    arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                    100
                )
            }
        }

        binding.btnToggleSound.setOnClickListener {
            GuardStateStore.setSoundEnabled(this, !GuardStateStore.soundEnabled)
            refreshSoundButton()
        }

        binding.bottomNav.setOnItemSelectedListener { item ->
            val fragment: Fragment = when (item.itemId) {
                R.id.nav_detector -> DetectorFragment()
                R.id.nav_chatbot -> ChatbotFragment()
                R.id.nav_simulator -> SimulatorFragment()
                else -> GuardFragment()
            }
            supportFragmentManager.beginTransaction()
                .replace(R.id.fragmentContainer, fragment)
                .commit()
            true
        }

        if (savedInstanceState == null) {
            supportFragmentManager.beginTransaction()
                .replace(R.id.fragmentContainer, GuardFragment())
                .commit()
        }

        refreshSoundButton()
    }

    override fun onResume() {
        super.onResume()
        GuardStateStore.addListener(this)
        pulseHandler.post(pulseRunnable)
    }

    override fun onPause() {
        pulseHandler.removeCallbacks(pulseRunnable)
        GuardStateStore.removeListener(this)
        super.onPause()
    }

    override fun onGuardStateChanged() {
        runOnUiThread { updateHeaderPulse() }
    }

    private fun refreshSoundButton() {
        val on = GuardStateStore.soundEnabled
        val color = ContextCompat.getColor(this, if (on) R.color.cs_emerald else R.color.cs_text_secondary)
        binding.btnToggleSound.text = if (on) "Sound: ON" else "Sound: OFF"
        binding.btnToggleSound.setTextColor(color)
        binding.btnToggleSound.strokeColor = ColorStateList.valueOf(color)
    }

    private fun updateHeaderPulse() {
        if (!GuardStateStore.protectionEnabled) {
            val muted = ContextCompat.getColor(this, R.color.cs_text_secondary)
            binding.headerPulseDot.backgroundTintList = ColorStateList.valueOf(muted)
            binding.headerStatusText.text = "Screen Guard: OFF (Paused)"
            return
        }
        val dangerous = GuardStateStore.latestAnalysis.isDangerous
        val switchedRecently = System.currentTimeMillis() - GuardStateStore.appSwitchedAtMs < 2500L
        val color = when {
            dangerous -> if (pulsePhase) R.color.cs_rose else R.color.cs_surface_dark
            switchedRecently -> if (pulsePhase) R.color.cs_emerald else R.color.cs_cyan
            else -> if (pulsePhase) R.color.cs_emerald else R.color.cs_card_border
        }
        binding.headerPulseDot.backgroundTintList =
            ColorStateList.valueOf(ContextCompat.getColor(this, color))
        binding.headerStatusText.text = when {
            dangerous -> "ALERT: Dangerous content detected (${GuardStateStore.latestAnalysis.riskScore}/100)"
            switchedRecently -> "Switched App -> ${GuardStateStore.activeAppPackage}"
            else -> "Android 10+ Screen & Scam Guard"
        }
    }
}
