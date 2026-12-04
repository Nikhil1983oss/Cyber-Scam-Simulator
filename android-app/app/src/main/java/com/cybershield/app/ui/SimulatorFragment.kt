package com.cybershield.app.ui

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.cybershield.app.R
import com.cybershield.app.databinding.FragmentSimulatorBinding
import com.cybershield.app.service.AlertAudioPlayer

data class MobileSimDrill(
    val rule: String,
    val appHeader: String,
    val sender: String,
    val body: String,
    val xrayClues: String,
    val unsafeChoice: String,
    val safeChoice: String,
    val unsafeFeedback: String,
    val safeFeedback: String
)

class SimulatorFragment : Fragment() {

    private var _binding: FragmentSimulatorBinding? = null
    private val binding get() = _binding!!

    private val drills = listOf(
        MobileSimDrill(
            rule = "3-Second Rule: Entering UPI PIN ALWAYS sends money OUT — never IN.",
            appHeader = "WhatsApp • OLX Buyer",
            sender = "+91-87654-33102",
            body = "Sending Rs 4,500 for your item! Just scan this QR code and enter your UPI PIN to receive money.",
            xrayClues = "🔍 QR + UPI PIN is ONLY for paying money out.\n🔍 Never enter UPI PIN to receive money or refunds.",
            unsafeChoice = "Scan QR & Enter UPI PIN",
            safeChoice = "Refuse QR & Block Buyer",
            unsafeFeedback = "SCAM TRAP! Rs 4,500 was debited from your virtual wallet! DO NOT enter UPI PIN to receive money.",
            safeFeedback = "SAFE! You protected Rs 50,000. Genuine buyers only need your UPI ID — never your PIN."
        ),
        MobileSimDrill(
            rule = "3-Second Rule: Banks never send .xyz links or ask CVV for KYC.",
            appHeader = "SMS Alert • Unknown Number",
            sender = "+91-98110-44219",
            body = "URGENT: Your SBI bank account will be blocked at 6 PM! Update PAN & KYC now at http://sbi-kyc-update.xyz/verify",
            xrayClues = "🔍 10-digit personal mobile sender instead of official bank ID.\n🔍 Fake .xyz domain instead of sbi.co.in.\n🔍 Fear deadline ('blocked at 6 PM').",
            unsafeChoice = "Tap Link & Enter Card/OTP",
            safeChoice = "Ignore SMS & Check Bank App",
            unsafeFeedback = "SCAM TRAP! Fake KYC page stole CVV & OTP and drained Rs 45,000 from the virtual wallet.",
            safeFeedback = "SAFE! Your official bank app confirms KYC is fine. Never tap .xyz links in SMS."
        ),
        MobileSimDrill(
            rule = "3-Second Rule: 'Digital Arrest' is 100% fake — Police never arrest on video.",
            appHeader = "Video Call • Mumbai Cyber Cell",
            sender = "Unknown +91-99001-77112",
            body = "\"Your Aadhaar parcel has illegal items! You are under DIGITAL ARREST. Stay on video & transfer Rs 45,000 RBI bond — tell nobody!\"",
            xrayClues = "🔍 Indian law has NO 'Digital Arrest' over Skype/WhatsApp.\n🔍 Police/CBI never collect verification money online.",
            unsafeChoice = "Stay on Call & Pay Rs 45,000",
            safeChoice = "Hang Up & Call 1930 / Family",
            unsafeFeedback = "SCAM TRAP! Virtual Rs 45,000 lost to an impersonator. Real police never arrest via video call.",
            safeFeedback = "SAFE! Disconnecting and telling family breaks the Digital Arrest scam instantly."
        ),
        MobileSimDrill(
            rule = "3-Second Rule: Real jobs pay YOU — never deposit money into Telegram tasks.",
            appHeader = "Telegram • HR Priya",
            sender = "+44-7911-123456",
            body = "We sent Rs 150 bonus for liking 3 videos! Now deposit Rs 2,000 into VIP Task to withdraw Rs 8,000 profit.",
            xrayClues = "🔍 Foreign +44 number offering unrealistic daily pay.\n🔍 Rs 150 payout is bait to steal Rs 2,000+ in prepaid tasks.",
            unsafeChoice = "Deposit Rs 2,000 for VIP Task",
            safeChoice = "Stop & Block Recruiter",
            unsafeFeedback = "SCAM TRAP! After Rs 2,000, scammers demanded Rs 15,000 more and blocked your account.",
            safeFeedback = "SAFE! Never deposit money to unlock job earnings or withdrawals."
        )
    )

    private var index = 0
    private var wallet = 50000
    private var xrayVisible = false

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentSimulatorBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnToggleXray.setOnClickListener {
            xrayVisible = !xrayVisible
            binding.tvSimXray.visibility = if (xrayVisible) View.VISIBLE else View.GONE
            binding.btnToggleXray.text = if (xrayVisible) "Hide Scam X-Ray Clues" else "Show Scam X-Ray Clues"
        }

        binding.btnSimChoice1.setOnClickListener {
            val d = drills[index]
            wallet = maxOf(5000, wallet - 45000)
            showFeedback(d.unsafeFeedback, isSafe = false)
            AlertAudioPlayer.playDangerAlert(requireContext(), force = true)
        }

        binding.btnSimChoice2.setOnClickListener {
            val d = drills[index]
            showFeedback(d.safeFeedback, isSafe = true)
        }

        binding.btnNextSim.setOnClickListener {
            index = (index + 1) % drills.size
            wallet = 50000
            renderDrill()
        }

        renderDrill()
    }

    private fun renderDrill() {
        val d = drills[index]
        xrayVisible = false
        binding.tvSimWallet.text = "Wallet: ₹$wallet"
        binding.tvSimWallet.setTextColor(ContextCompat.getColor(requireContext(), R.color.cs_emerald))
        binding.tvSimRule.text = d.rule
        binding.tvSimAppHeader.text = d.appHeader
        binding.tvSimSender.text = d.sender
        binding.tvSimBody.text = d.body
        binding.tvSimXray.text = d.xrayClues
        binding.tvSimXray.visibility = View.GONE
        binding.btnToggleXray.text = "Show Scam X-Ray Clues"
        binding.btnSimChoice1.text = d.unsafeChoice
        binding.btnSimChoice2.text = d.safeChoice
        binding.tvSimFeedback.visibility = View.GONE
    }

    private fun showFeedback(msg: String, isSafe: Boolean) {
        val ctx = requireContext()
        val color = ContextCompat.getColor(ctx, if (isSafe) R.color.cs_emerald else R.color.cs_rose)
        binding.tvSimWallet.text = "Wallet: ₹$wallet"
        binding.tvSimWallet.setTextColor(color)
        binding.tvSimFeedback.visibility = View.VISIBLE
        binding.tvSimFeedback.setTextColor(color)
        binding.tvSimFeedback.text = msg
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
