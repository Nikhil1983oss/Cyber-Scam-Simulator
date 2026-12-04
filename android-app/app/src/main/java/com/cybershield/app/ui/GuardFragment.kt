package com.cybershield.app.ui

import android.content.Intent
import android.content.res.ColorStateList
import android.os.Bundle
import android.provider.Settings
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.cybershield.app.R
import com.cybershield.app.databinding.FragmentGuardBinding
import com.cybershield.app.engine.GuardStateStore
import com.cybershield.app.engine.ScamEngine
import com.cybershield.app.service.AlertAudioPlayer

class GuardFragment : Fragment(), GuardStateStore.Listener {

    private var _binding: FragmentGuardBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentGuardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnEnableAccessibility.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }

        binding.switchGuardOnOff.setOnCheckedChangeListener { _, isChecked ->
            GuardStateStore.setProtectionEnabled(requireContext(), isChecked)
            refreshUi()
        }

        binding.btnTestDangerSound.setOnClickListener {
            if (!GuardStateStore.protectionEnabled) {
                GuardStateStore.setProtectionEnabled(requireContext(), true)
            }
            val sampleScam = "URGENT: Your SBI bank account will be blocked today! Update KYC at http://sbi-kyc-update.xyz/verify and enter OTP & UPI PIN."
            val analysis = ScamEngine.analyze(sampleScam)
            GuardStateStore.recordScreenAnalysis("Simulated Test Alert", analysis)
            AlertAudioPlayer.playDangerAlert(requireContext(), force = true)
        }

        refreshUi()
    }

    override fun onResume() {
        super.onResume()
        GuardStateStore.addListener(this)
        refreshUi()
    }

    override fun onPause() {
        GuardStateStore.removeListener(this)
        super.onPause()
    }

    override fun onGuardStateChanged() {
        activity?.runOnUiThread {
            if (_binding != null) refreshUi()
        }
    }

    private fun refreshUi() {
        val ctx = context ?: return
        val enabled = GuardStateStore.isAccessibilityEnabled(ctx)
        val guardOn = GuardStateStore.protectionEnabled
        val latest = GuardStateStore.latestAnalysis
        val emerald = ContextCompat.getColor(ctx, R.color.cs_emerald)
        val rose = ContextCompat.getColor(ctx, R.color.cs_rose)
        val amber = ContextCompat.getColor(ctx, R.color.cs_amber)
        val muted = ContextCompat.getColor(ctx, R.color.cs_text_secondary)

        if (binding.switchGuardOnOff.isChecked != guardOn) {
            binding.switchGuardOnOff.isChecked = guardOn
        }
        binding.switchGuardOnOff.text = if (guardOn) "ON" else "OFF"
        binding.btnEnableAccessibility.text = if (enabled) "Accessibility: ACTIVE" else "Enable Screen Guard"
        binding.tvActiveApp.text = if (guardOn) {
            "Active App: ${GuardStateStore.activeAppPackage}"
        } else {
            "Protection Paused (Switch ON above to resume)"
        }

        if (!guardOn) {
            binding.guardPulseCard.strokeColor = muted
            binding.cardPulseDot.backgroundTintList = ColorStateList.valueOf(muted)
            binding.tvGuardHeadline.setTextColor(muted)
            binding.tvGuardHeadline.text = "Live Screen Guard: OFF"
            binding.tvLatestGuidance.text = "In-app protection is turned OFF. Flip the switch to ON whenever you want Cyber Shield to watch your screen."
        } else if (latest.isDangerous) {
            binding.guardPulseCard.strokeColor = rose
            binding.cardPulseDot.backgroundTintList = ColorStateList.valueOf(rose)
            binding.tvGuardHeadline.setTextColor(rose)
            binding.tvGuardHeadline.text = latest.headline
            binding.tvLatestGuidance.text = "${latest.clues.firstOrNull() ?: ""}\nDON'T: ${latest.donts.firstOrNull() ?: ""}"
        } else if (latest.riskScore >= 30) {
            binding.guardPulseCard.strokeColor = amber
            binding.cardPulseDot.backgroundTintList = ColorStateList.valueOf(amber)
            binding.tvGuardHeadline.setTextColor(amber)
            binding.tvGuardHeadline.text = latest.headline
            binding.tvLatestGuidance.text = latest.clues.firstOrNull() ?: ""
        } else {
            binding.guardPulseCard.strokeColor = emerald
            binding.cardPulseDot.backgroundTintList = ColorStateList.valueOf(emerald)
            binding.tvGuardHeadline.setTextColor(emerald)
            binding.tvGuardHeadline.text = if (enabled) {
                "Live Screen Guard: Watching (Safe)"
            } else {
                "Tap 'Enable Screen Guard' for Live Protection"
            }
            binding.tvLatestGuidance.text = if (enabled) {
                "Cyber Shield is monitoring screen text across apps and will sound an alarm if any scam or malicious link appears."
            } else {
                "Turn on Cyber Shield Live Screen Guard in Android Accessibility Settings (supports Android 10+)."
            }
        }

        val history = GuardStateStore.getHistory()
        binding.tvAlertHistory.text = if (history.isEmpty()) {
            "No threats detected yet. Tap 'Test Alarm' or open any app while Screen Guard is ON."
        } else {
            history.joinToString("\n\n") { entry ->
                "[${entry.timestamp}] ${entry.appPackage} -> ${entry.analysis.headline}\n${entry.analysis.clues.firstOrNull() ?: ""}"
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
