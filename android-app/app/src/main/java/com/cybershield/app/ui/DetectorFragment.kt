package com.cybershield.app.ui

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.cybershield.app.R
import com.cybershield.app.databinding.FragmentDetectorBinding
import com.cybershield.app.engine.ScamEngine
import com.cybershield.app.service.AlertAudioPlayer

class DetectorFragment : Fragment() {

    private var _binding: FragmentDetectorBinding? = null
    private val binding get() = _binding!!
    private var lastSafeReply: String = ""

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentDetectorBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnSampleKyc.setOnClickListener {
            binding.etDetectorInput.setText("URGENT: Your SBI bank account will be blocked today! Update KYC at http://sbi-kyc-update.xyz/verify and enter OTP.")
        }
        binding.btnSampleUpi.setOnClickListener {
            binding.etDetectorInput.setText("OLX buyer sent QR code: scan it and enter your UPI PIN to receive Rs 4,500 cashback.")
        }
        binding.btnSamplePoker.setOnClickListener {
            binding.etDetectorInput.setText("Best Online Poker Sites for Real Money! Welcome Bonus 300% up to $2,000 + 20% Instant Cash. Standard terms and conditions apply.")
        }
        binding.btnSampleSafe.setOnClickListener {
            binding.etDetectorInput.setText("Your OTP for login to SBI NetBanking is 482910. Do NOT share this OTP with anyone.")
        }

        binding.btnAnalyzeInput.setOnClickListener {
            val text = binding.etDetectorInput.text?.toString().orEmpty()
            val result = ScamEngine.analyze(text)
            val ctx = requireContext()
            val colorRes = when {
                result.isDangerous -> R.color.cs_rose
                result.riskScore >= 30 -> R.color.cs_amber
                else -> R.color.cs_emerald
            }
            val color = ContextCompat.getColor(ctx, colorRes)

            binding.detectorResultCard.visibility = View.VISIBLE
            binding.detectorResultCard.strokeColor = color
            binding.tvResultHeadline.setTextColor(color)
            binding.tvResultHeadline.text = result.headline
            binding.tvResultClues.text = result.clues.joinToString("\n") { "• $it" }
            binding.tvResultDosDonts.text = buildString {
                appendLine("WHAT TO DO:")
                result.dos.forEach { appendLine("✓ $it") }
                appendLine("\nWHAT NOT TO DO:")
                result.donts.forEach { append("✕ $it\n") }
            }.trim()

            lastSafeReply = result.safeReply
            if (result.isDangerous) {
                AlertAudioPlayer.playDangerAlert(ctx, force = true)
            }
        }

        binding.btnCopySafeReply.setOnClickListener {
            if (lastSafeReply.isNotEmpty()) {
                val cm = requireContext().getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("CyberShieldSafeReply", lastSafeReply))
                Toast.makeText(requireContext(), "Safe reply copied!", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
