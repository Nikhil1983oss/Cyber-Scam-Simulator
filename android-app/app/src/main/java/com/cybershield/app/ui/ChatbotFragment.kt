package com.cybershield.app.ui

import android.os.Bundle
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.cybershield.app.R
import com.cybershield.app.databinding.FragmentChatbotBinding
import com.cybershield.app.engine.ScamEngine
import com.cybershield.app.service.AlertAudioPlayer

class ChatbotFragment : Fragment() {

    private var _binding: FragmentChatbotBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentChatbotBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        appendBubble(
            "Hi! I am Cyber Shield Safety Bot. Ask for any safety protocol or paste any suspicious message, link, or ad from your phone screen.",
            isUser = false,
            isDanger = false
        )

        binding.chipScreenHelp.setOnClickListener { askBot("How does screen protection work?") }
        binding.chipUpi.setOnClickListener { askBot("UPI QR protocol") }
        binding.chipKyc.setOnClickListener { askBot("KYC link protocol") }
        binding.chipArrest.setOnClickListener { askBot("Digital Arrest protocol") }
        binding.chipEmergency.setOnClickListener { askBot("1930 emergency protocol") }

        binding.btnChatSend.setOnClickListener {
            val text = binding.etChatInput.text?.toString()?.trim().orEmpty()
            if (text.isNotEmpty()) {
                binding.etChatInput.setText("")
                askBot(text)
            }
        }
    }

    private fun askBot(query: String) {
        appendBubble(query, isUser = true, isDanger = false)
        val (reply, analysis) = ScamEngine.answerBotQuery(query, "Safety Bot")
        val danger = analysis?.isDangerous == true
        appendBubble(reply, isUser = false, isDanger = danger)
        if (danger) {
            AlertAudioPlayer.playDangerAlert(requireContext(), force = true)
        }
    }

    private fun appendBubble(text: String, isUser: Boolean, isDanger: Boolean) {
        val ctx = context ?: return
        val tv = TextView(ctx).apply {
            this.text = text
            textSize = 13f
            setPadding(28, 20, 28, 20)
            val params = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                bottomMargin = 18
                gravity = if (isUser) Gravity.END else Gravity.START
            }
            layoutParams = params

            when {
                isUser -> {
                    setBackgroundColor(ContextCompat.getColor(ctx, R.color.cs_cyan))
                    setTextColor(ContextCompat.getColor(ctx, R.color.cs_surface_dark))
                }
                isDanger -> {
                    setBackgroundColor(0xFF3B0D18.toInt())
                    setTextColor(ContextCompat.getColor(ctx, R.color.cs_rose))
                }
                else -> {
                    setBackgroundColor(ContextCompat.getColor(ctx, R.color.cs_card))
                    setTextColor(ContextCompat.getColor(ctx, R.color.cs_text_primary))
                }
            }
        }

        binding.chatContainer.addView(tv)
        binding.chatScrollView.post {
            binding.chatScrollView.fullScroll(View.FOCUS_DOWN)
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
