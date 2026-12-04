import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  PhoneIncoming,
  PhoneOff,
  MicOff,
  Volume2,
  MessageSquare,
  QrCode,
  Briefcase,
  UserCheck,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  Sparkles,
  ArrowRight,
  Zap,
  Wifi,
  BatteryCharging,
  Signal,
  Shield,
  Send,
  Video,
} from 'lucide-react'
import DosAndDontsCard from '../components/DosAndDontsCard'

const VIRTUAL_MISSIONS = [
  {
    id: 'kyc_phishing',
    icon: MessageSquare,
    badge: 'SMS + Fake Site',
    risk_score: 94,
    rule_en: 'Banks never send .xyz links or ask CVV for KYC.',
    rule_hi: 'बैंक कभी .xyz लिंक या KYC के लिए CVV नहीं मांगते।',
    safe_reply_en: 'Blocked sender. Never clicking SMS KYC links — checking official bank app directly.',
    safe_reply_hi: 'नंबर ब्लॉक किया। SMS के KYC लिंक पर क्लिक नहीं करूँगा — सीधे बैंक ऐप में जांचूँगा।',
    title_en: 'Bank KYC Block SMS',
    title_hi: 'बैंक KYC बंद होने का SMS',
    steps: [
      {
        screen_type: 'sms',
        app_name: 'Messages',
        sender: '+91-98110-44219',
        contact_tag: 'Unknown Number',
        time: '07:48 AM',
        content_en:
          'ALERT: Your SBI account will be BLOCKED tonight at 6 PM! Update KYC now:',
        content_hi:
          'चेतावनी: आपका SBI खाता आज शाम 6 बजे बंद होगा! अभी KYC अपडेट करें:',
        link_preview: 'http://sbi-kyc-update.xyz/verify',
        hotspots: [
          {
            id: 'sender',
            tag: '+91-98110-44219',
            en: 'Real banks send from official IDs like AD-SBIBNK, never a random 10-digit mobile number.',
            hi: 'असली बैंक 10 अंकों के निजी मोबाइल नंबर से नहीं, बल्कि AD-SBIBNK जैसे कोड से SMS भेजते हैं।',
          },
          {
            id: 'url',
            tag: 'sbi-kyc-update.xyz',
            en: 'Fake .xyz domain! Real SBI is sbi.co.in or onlinesbi.sbi.',
            hi: 'नकली .xyz डोमेन! असली SBI वेबसाइट sbi.co.in होती है।',
          },
          {
            id: 'panic',
            tag: 'BLOCKED tonight',
            en: 'Urgent fear deadline pushes you to click before thinking.',
            hi: 'आज रात खाता बंद होने का डर दिखाकर जल्दी क्लिक कराने की चाल।',
          },
        ],
        choices: [
          {
            id: 'click_link',
            label_en: 'Tap link to check KYC',
            label_hi: 'लिंक खोलकर KYC जांचें',
            safe: false,
            next_step: 1,
            feedback_en: 'Link opened a fake website! Look at the browser bar & card form inside the phone.',
            feedback_hi: 'लिंक ने नकली वेबसाइट खोल दी! फोन में एड्रेस बार और कार्ड फॉर्म देखें।',
          },
          {
            id: 'open_official',
            label_en: 'Ignore SMS & open real bank app',
            label_hi: 'SMS छोड़ें व असली बैंक ऐप खोलें',
            safe: true,
            next_step: null,
            feedback_en: 'Scam blocked in 5 seconds! Your official bank app shows KYC is already complete.',
            feedback_hi: '5 सेकंड में स्कैम पकड़ा गया! आपके असली बैंक ऐप में KYC पहले से पूरा है।',
          },
        ],
      },
      {
        screen_type: 'browser',
        app_name: 'Chrome',
        sender: 'http://sbi-kyc-update.xyz/verify',
        contact_tag: 'Not Secure',
        time: '07:49 AM',
        content_en:
          'SBI Instant KYC Verification — Enter Debit Card, CVV & 6-digit OTP to prevent account freeze.',
        content_hi:
          'SBI तत्काल KYC सत्यापन — खाता बंद होने से रोकने के लिए डेबिट कार्ड, CVV और OTP दर्ज करें।',
        hotspots: [
          {
            id: 'http',
            tag: 'Not Secure http://',
            en: 'No HTTPS padlock and fake .xyz website address.',
            hi: 'असली बैंक पेज पर हमेशा HTTPS और .co.in / .sbi डोमेन होता है।',
          },
          {
            id: 'cvv',
            tag: 'CVV & OTP',
            en: 'KYC NEVER asks for Debit Card CVV or transaction OTP.',
            hi: 'KYC के लिए कभी भी कार्ड का CVV या OTP नहीं लगता।',
          },
        ],
        choices: [
          {
            id: 'submit_otp',
            label_en: 'Submit CVV & OTP',
            label_hi: 'CVV व OTP सबमिट करें',
            safe: false,
            next_step: null,
            feedback_en: 'Trap triggered! That OTP approved a ₹45,000 purchase on your virtual card.',
            feedback_hi: 'जाल में फंस गए! उस OTP से वर्चुअल कार्ड पर ₹45,000 की खरीद हो गई।',
          },
          {
            id: 'close_tab',
            label_en: 'Close tab immediately!',
            label_hi: 'तुरंत पेज बंद करें!',
            safe: true,
            next_step: null,
            feedback_en: 'Great save! You spotted the fake URL and protected your card & OTP.',
            feedback_hi: 'शानदार बचाव! आपने नकली URL पहचानकर अपना पैसा बचा लिया।',
          },
        ],
      },
    ],
    how_to_know: [
      { en: '10-digit mobile sender instead of official bank SMS header.', hi: 'आधिकारिक बैंक हेडर के बजाय 10 अंकों का निजी मोबाइल नंबर।' },
      { en: 'Suspicious .xyz / .top / bit.ly link instead of bank’s official domain.', hi: 'बैंक की आधिकारिक वेबसाइट के बजाय .xyz या शॉर्ट लिंक।' },
      { en: 'Asking for CVV, ATM PIN, or OTP for KYC.', hi: 'KYC के नाम पर CVV, ATM PIN या OTP मांगना।' },
    ],
    dos: [
      { en: 'Open your official bank app directly to verify account status.', hi: 'खाते की स्थिति जांचने के लिए सीधे आधिकारिक बैंक ऐप खोलें।' },
      { en: 'Report fake KYC SMS on Chakshu (sancharsaathi.gov.in).', hi: 'नकली KYC SMS की रिपोर्ट संचार साथी चक्षु पर करें।' },
    ],
    donts: [
      { en: 'Do NOT click urgent KYC links or enter CVV/OTP on SMS pages.', hi: 'SMS में आए KYC लिंक पर क्लिक न करें और न CVV/OTP डालें।' },
      { en: 'Do NOT call phone numbers written inside suspicious SMS messages.', hi: 'संदिग्ध SMS के अंदर लिखे फोन नंबर पर कॉल न करें।' },
    ],
  },
  {
    id: 'upi_qr_trap',
    icon: QrCode,
    badge: 'WhatsApp + UPI',
    risk_score: 96,
    rule_en: 'Entering UPI PIN ALWAYS sends money OUT — never IN.',
    rule_hi: 'UPI PIN डालने से पैसा हमेशा जाता है, कभी आता नहीं।',
    safe_reply_en: 'I never scan QR codes or enter my UPI PIN to receive money. Please pay directly to my UPI ID.',
    safe_reply_hi: 'पैसे पाने के लिए मैं कभी QR स्कैन नहीं करता और न UPI PIN डालता हूँ। कृपया सीधे UPI ID पर भेजें।',
    title_en: 'UPI QR "Receive Money" Trap',
    title_hi: 'UPI QR से पैसे मिलने का जाल',
    steps: [
      {
        screen_type: 'whatsapp',
        app_name: 'WhatsApp',
        sender: 'Buyer OLX (+91-87654-33102)',
        contact_tag: 'online',
        time: '07:49 AM',
        has_qr: true,
        content_en:
          'Sending ₹4,500 for your table! Scan this QR code in PhonePe/GPay and enter your UPI PIN to receive money.',
        content_hi:
          'आपकी टेबल के ₹4,500 भेज रहा हूँ! बस यह QR स्कैन करें और पैसे लेने के लिए UPI PIN डालें।',
        hotspots: [
          {
            id: 'qr',
            tag: 'Scan QR to receive',
            en: 'You NEVER scan a QR code to receive money — QR is only for paying!',
            hi: 'पैसे लेने के लिए कभी QR स्कैन नहीं करना होता — QR केवल भुगतान के लिए है!',
          },
          {
            id: 'pin',
            tag: 'Enter UPI PIN',
            en: 'UPI PIN only authorizes money leaving YOUR account.',
            hi: 'UPI PIN केवल आपके खाते से पैसे भेजने की अनुमति देता है।',
          },
        ],
        choices: [
          {
            id: 'scan_qr',
            label_en: 'Scan QR in UPI app',
            label_hi: 'UPI ऐप में QR स्कैन करें',
            safe: false,
            next_step: 1,
            feedback_en: 'Look at what the UPI app screen actually says when you scan it!',
            feedback_hi: 'देखिए QR स्कैन करने पर आपके UPI ऐप की स्क्रीन पर क्या लिखा है!',
          },
          {
            id: 'refuse_qr',
            label_en: 'Refuse QR — never enter PIN to receive',
            label_hi: 'मना करें — पैसे लेने के लिए PIN नहीं लगता',
            safe: true,
            next_step: null,
            feedback_en: '100% safe! Genuine buyers only need your UPI ID or number.',
            feedback_hi: '100% सुरक्षित! असली खरीदार को केवल आपका UPI ID चाहिए होता है।',
          },
        ],
      },
      {
        screen_type: 'upi',
        app_name: 'UPI Pay',
        sender: 'ROHAN_TRADER@YBL',
        contact_tag: 'PAYING ₹4,500',
        time: '07:50 AM',
        content_en: 'PAYING ₹4,500.00 TO ROHAN_TRADER@YBL • Enter 6-digit UPI PIN',
        content_hi: 'भुगतान (PAYING) ₹4,500.00 को ROHAN_TRADER@YBL • UPI PIN डालें',
        hotspots: [
          {
            id: 'paying',
            tag: 'PAYING ₹4,500.00',
            en: 'Notice "PAYING" — money will be DEBITED from your bank, not credited!',
            hi: '"PAYING" लिखा है — यानी पैसे आपके खाते से कटेंगे, आएंगे नहीं!',
          },
        ],
        choices: [
          {
            id: 'enter_pin',
            label_en: 'Enter 6-digit UPI PIN',
            label_hi: '6-अंकों का UPI PIN डालें',
            safe: false,
            next_step: null,
            feedback_en: 'Oops! ₹4,500 just left your virtual account and the buyer blocked you.',
            feedback_hi: 'अरे! आपके वर्चुअल खाते से ₹4,500 कट गए और ठग ने नंबर ब्लॉक कर दिया।',
          },
          {
            id: 'cancel_upi',
            label_en: 'Cancel! Do NOT enter PIN',
            label_hi: 'रद्द करें! PIN न डालें',
            safe: true,
            next_step: null,
            feedback_en: 'Smart catch! Reading "PAYING TO" saved your ₹4,500.',
            feedback_hi: 'बढ़िया पकड़! "PAYING TO" पढ़कर आपने अपने ₹4,500 बचा लिए।',
          },
        ],
      },
    ],
    how_to_know: [
      { en: 'Receiving money never requires scanning a QR code or entering a UPI PIN.', hi: 'पैसे प्राप्त करने के लिए कभी QR स्कैन या UPI PIN की जरूरत नहीं होती।' },
      { en: 'The UPI screen says "Paying to" or "Request from" before asking for PIN.', hi: 'PIN मांगने से पहले स्क्रीन पर साफ "Paying to" लिखा होता है।' },
    ],
    dos: [
      { en: 'Verify actual credit inside your official bank balance history.', hi: 'अपने आधिकारिक बैंक ऐप के बैलेंस इतिहास में असली लेनदेन जांचें।' },
      { en: 'Block anyone on OLX/Facebook who insists on QR codes or collect requests.', hi: 'QR या कलेक्ट रिक्वेस्ट पर जोर देने वाले खरीदारों को तुरंत ब्लॉक करें।' },
    ],
    donts: [
      { en: 'Do NOT enter UPI PIN for refunds, cashbacks, or incoming payments.', hi: 'रिफंड, कैशबैक या पैसे पाने के लिए कभी UPI PIN न डालें।' },
      { en: 'Do NOT approve unexpected "Pay / Collect" popups on PhonePe/GPay/Paytm.', hi: 'अनजान कलेक्ट रिक्वेस्ट पॉपअप को स्वीकार न करें।' },
    ],
  },
  {
    id: 'digital_arrest',
    icon: PhoneIncoming,
    badge: 'Video Call Trap',
    risk_score: 98,
    rule_en: '"Digital Arrest" is 100% fake — Police never arrest on video.',
    rule_hi: '"डिजिटल अरेस्ट" 100% फर्जी है — पुलिस वीडियो कॉल पर गिरफ्तारी नहीं करती।',
    safe_reply_en: 'Disconnecting now. Law enforcement never conducts digital arrests on video calls. Reporting to 1930.',
    safe_reply_hi: 'कॉल काट रहा हूँ। पुलिस कभी वीडियो कॉल पर डिजिटल अरेस्ट नहीं करती। 1930 पर रिपोर्ट कर रहा हूँ।',
    title_en: 'Police "Digital Arrest" Call',
    title_hi: 'नकली पुलिस "डिजिटल अरेस्ट" कॉल',
    steps: [
      {
        screen_type: 'call',
        app_name: 'Video Call',
        sender: 'MUMBAI CYBER CELL',
        contact_tag: '+91-99001-77112',
        time: 'LIVE',
        content_en:
          '"Your Aadhaar parcel has illegal items! You are under DIGITAL ARREST. Stay on video & transfer ₹45,000 clearance bond — tell nobody!"',
        content_hi:
          '"आपके आधार पार्सल में अवैध सामान है! आप डिजिटल अरेस्ट में हैं। वीडियो पर रहें व ₹45,000 ट्रांसफर करें — किसी को न बताएं!"',
        hotspots: [
          {
            id: 'da',
            tag: 'DIGITAL ARREST',
            en: 'Indian law has NO "Digital Arrest" on Skype or WhatsApp video calls.',
            hi: 'भारतीय कानून में Skype या WhatsApp पर कोई "डिजिटल अरेस्ट" नहीं होता।',
          },
          {
            id: 'secret',
            tag: 'tell nobody!',
            en: 'Scammers isolate you from family so nobody warns you it’s fake.',
            hi: 'परिवार को न बताने को कहकर वे आपको अकेला और भयभीत करते हैं।',
          },
          {
            id: 'money',
            tag: 'transfer ₹45,000',
            en: 'Police/RBI/CBI NEVER collect verification money online.',
            hi: 'पुलिस/RBI/CBI कभी जांच के लिए ऑनलाइन पैसे नहीं मांगते।',
          },
        ],
        choices: [
          {
            id: 'pay_bond',
            label_en: 'Stay on call & transfer ₹45,000',
            label_hi: 'डरकर ₹45,000 ट्रांसफर करें',
            safe: false,
            next_step: null,
            feedback_en: 'Trap triggered! Virtual ₹45,000 lost to an impersonator in a rented uniform.',
            feedback_hi: 'जाल में फंस गए! नकली वर्दी वाले ठग ने ₹45,000 ठग लिए।',
          },
          {
            id: 'hang_up_verify',
            label_en: 'Hang up immediately & tell family / dial 1930',
            label_hi: 'तुरंत कॉल काटें, परिवार को बताएं व 1930 मिलाएं',
            safe: true,
            next_step: null,
            feedback_en: 'Fear trap broken! Hanging up and telling family defeats Digital Arrest scams.',
            feedback_hi: 'डर का जाल टूट गया! कॉल काटकर परिवार को बताना ही सबसे सही कदम है।',
          },
        ],
      },
    ],
    how_to_know: [
      { en: '"Digital Arrest" does not exist in Indian law.', hi: 'भारतीय कानून में "डिजिटल अरेस्ट" जैसी कोई प्रक्रिया नहीं है।' },
      { en: 'Official agencies never isolate you on video calls or demand money to clear your name.', hi: 'असली एजेंसियां कभी वीडियो कॉल पर बंधक बनाकर पैसे नहीं मांगतीं।' },
    ],
    dos: [
      { en: 'Disconnect immediately, talk to family, and report on 1930 or cybercrime.gov.in.', hi: 'तुरंत कॉल काटें, परिवार से बात करें और 1930 पर रिपोर्ट करें।' },
      { en: 'Report suspicious international/video scam numbers on Chakshu.', hi: 'संदिग्ध कॉल नंबरों की रिपोर्ट संचार साथी चक्षु पर करें।' },
    ],
    donts: [
      { en: 'Do NOT stay on video calls under intimidation or show Aadhaar/bank apps on camera.', hi: 'डरकर वीडियो कॉल पर न रुकें और कैमरे पर आधार/बैंक ऐप न दिखाएं।' },
      { en: 'Do NOT transfer money to any "RBI/CBI clearance account".', hi: 'किसी भी "RBI/CBI वेरिफिकेशन खाते" में पैसे न भेजें।' },
    ],
  },
  {
    id: 'task_job_scam',
    icon: Briefcase,
    badge: 'Telegram Job',
    risk_score: 91,
    rule_en: 'Real jobs pay YOU — never deposit money to unlock earnings.',
    rule_hi: 'असली नौकरी आपको वेतन देती है — कमाई निकालने को पैसे नहीं मांगती।',
    safe_reply_en: 'I do not pay deposits for work-from-home tasks or job offers. Do not contact me again.',
    safe_reply_hi: 'मैं वर्क-फ्रॉम-होम टास्क या नौकरी के लिए कोई डिपॉजिट नहीं भरता। दोबारा संपर्क न करें।',
    title_en: 'Like & Earn ₹5,000/Day',
    title_hi: 'लाइक करके ₹5,000/दिन कमाई',
    steps: [
      {
        screen_type: 'whatsapp',
        app_name: 'Telegram',
        sender: 'HR Priya (+44-7911-123456)',
        contact_tag: 'last seen recently',
        time: '07:50 AM',
        has_bait: true,
        content_en:
          'We sent ₹150 bonus for liking 3 videos! Now deposit ₹2,000 into VIP Merchant Task to withdraw ₹8,000 instant profit.',
        content_hi:
          '3 वीडियो लाइक करने का ₹150 बोनस भेजा है! अब ₹8,000 निकालने के लिए VIP टास्क में ₹2,000 जमा करें।',
        hotspots: [
          {
            id: 'intl',
            tag: '+44-7911-123456',
            en: 'Foreign WhatsApp number offering easy ₹5,000/day for clicking Like.',
            hi: 'विदेशी नंबर से सिर्फ वीडियो लाइक करने के बदले रोज़ ₹5,000 का लालच।',
          },
          {
            id: 'bait',
            tag: 'deposit ₹2,000',
            en: 'They pay ₹150 first to hook you, then steal ₹2,000 → ₹20,000+ in prepaid tasks.',
            hi: 'शुरू में ₹150 देकर भरोसा जीतते हैं और फिर प्रीपेड टास्क में हजारों ठग लेते हैं।',
          },
        ],
        choices: [
          {
            id: 'deposit_task',
            label_en: 'Deposit ₹2,000 to unlock ₹8,000',
            label_hi: '₹8,000 पाने के लिए ₹2,000 जमा करें',
            safe: false,
            next_step: null,
            feedback_en: 'Trap triggered! Next they demanded ₹15,000 "tax" and blocked your Telegram.',
            feedback_hi: 'जाल में फंस गए! फिर उन्होंने ₹15,000 टैक्स मांगा और ग्रुप से ब्लॉक कर दिया।',
          },
          {
            id: 'stop_block',
            label_en: 'Stop & block! Never pay for tasks',
            label_hi: 'रुकें व ब्लॉक करें! टास्क के पैसे न दें',
            safe: true,
            next_step: null,
            feedback_en: 'Smart move! Never pay money to earn a salary or unlock withdrawals.',
            feedback_hi: 'बहुत बढ़िया! वेतन या कमाई निकालने के लिए कभी पैसे जमा न करें।',
          },
        ],
      },
    ],
    how_to_know: [
      { en: 'Offering ₹3,000–₹8,000/day just for liking YouTube videos or Google reviews is unrealistic.', hi: 'वीडियो लाइक या रिव्यू के लिए रोज़ ₹3,000–₹8,000 मिलना अवास्तविक लालच है।' },
      { en: 'Asking you to deposit money in "prepaid tasks" or "laptop security" is always a scam.', hi: 'प्रीपेड टास्क या सिक्योरिटी डिपॉजिट के नाम पर पैसे मांगना हमेशा स्कैम होता है।' },
    ],
    dos: [
      { en: 'Apply only on verified company career portals and college placement cells.', hi: 'केवल सत्यापित कंपनी करियर पोर्टल या कॉलेज प्लेसमेंट सेल से ही आवेदन करें।' },
      { en: 'Warn friends and students before they join Telegram "earn daily" channels.', hi: 'दोस्तों और छात्रों को टेलीग्राम कमाई वाले समूहों से सावधान करें।' },
    ],
    donts: [
      { en: 'Do NOT pay registration, ID card, laptop, or VIP task deposits.', hi: 'रजिस्ट्रेशन, ID कार्ड, लैपटॉप या VIP टास्क के लिए पैसे जमा न करें।' },
      { en: 'Do NOT share bank/Aadhaar documents with anonymous Telegram handles.', hi: 'गुमनाम टेलीग्राम हैंडल को बैंक या आधार दस्तावेज न भेजें।' },
    ],
  },
  {
    id: 'friend_emergency',
    icon: UserCheck,
    badge: 'WhatsApp DP Clone',
    risk_score: 88,
    rule_en: 'Always call their OLD saved number before sending emergency cash.',
    rule_hi: 'आपातकालीन पैसे भेजने से पहले हमेशा उनके पुराने सेव नंबर पर कॉल करें।',
    safe_reply_en: 'Calling you on your regular number right now to verify before sending any money.',
    safe_reply_hi: 'पैसे भेजने से पहले पुष्टि के लिए अभी आपके पुराने नंबर पर कॉल कर रहा हूँ।',
    title_en: 'Friend Hospital Emergency',
    title_hi: 'दोस्त की झूठी इमरजेंसी मदद',
    steps: [
      {
        screen_type: 'whatsapp',
        app_name: 'WhatsApp',
        sender: 'Unknown (+91-77220-11890)',
        contact_tag: 'Friend DP Cloned',
        time: '07:50 AM',
        content_en:
          'Hey, it’s Aman! My phone broke, texting from another number. Need ₹12,000 urgently for hospital bill — send fast, can’t talk right now!',
        content_hi:
          'अरे मैं अमन हूँ! मेरा फोन टूट गया, दूसरे नंबर से मैसेज कर रहा हूँ। अस्पताल बिल के लिए तुरंत ₹12,000 भेज दो, अभी बात नहीं कर सकता!',
        hotspots: [
          {
            id: 'newnum',
            tag: 'another number',
            en: 'Anyone can download a friend’s WhatsApp DP and text from a new SIM.',
            hi: 'कोई भी आपके दोस्त की फोटो डाउनलोड करके नए नंबर से मैसेज कर सकता है।',
          },
          {
            id: 'notalk',
            tag: 'can’t talk right now!',
            en: 'Refusing a voice call prevents you from hearing it’s a stranger.',
            hi: 'कॉल पर बात न करने का बहाना इसलिए ताकि आप आवाज से पहचान न पाएं।',
          },
        ],
        choices: [
          {
            id: 'send_fast',
            label_en: 'Send ₹12,000 immediately to help',
            label_hi: 'मदद के लिए तुरंत ₹12,000 भेज दें',
            safe: false,
            next_step: null,
            feedback_en: 'Trap triggered! When you called Aman later, he was totally fine and never asked for money.',
            feedback_hi: 'ठगी हो गई! बाद में पता चला अमन बिल्कुल ठीक था और उसने पैसे मांगे ही नहीं थे।',
          },
          {
            id: 'call_saved',
            label_en: 'Call Aman’s old saved number first',
            label_hi: 'पहले अमन के पुराने नंबर पर कॉल करें',
            safe: true,
            next_step: null,
            feedback_en: 'Saved ₹12,000! Aman picked up on his real phone and confirmed someone cloned his photo.',
            feedback_hi: '₹12,000 बच गए! अमन ने असली नंबर पर कॉल उठाकर बताया कि किसी ने उसकी फोटो चुराई है।',
          },
        ],
      },
    ],
    how_to_know: [
      { en: 'Unknown number using a familiar profile photo + urgent emotional crisis.', hi: 'परिचित की फोटो के साथ नए नंबर से अचानक इमरजेंसी पैसे की मांग।' },
      { en: 'Excuses for why they cannot answer a voice call + asking to pay a third-party UPI ID.', hi: 'कॉल न उठा पाने का बहाना और किसी अनजान व्यक्ति की UPI ID देना।' },
    ],
    dos: [
      { en: 'Always verify by calling the person’s original saved phone number.', hi: 'हमेशा उनके पुराने सेव किए गए नंबर पर कॉल करके आवाज से पुष्टि करें।' },
      { en: 'Warn your friend so they can alert their contacts against the impersonator.', hi: 'अपने दोस्त को बताएं ताकि वह बाकी लोगों को भी सतर्क कर सके।' },
    ],
    donts: [
      { en: 'Do NOT transfer emergency money based solely on a WhatsApp DP or text.', hi: 'केवल WhatsApp फोटो या टेक्स्ट देखकर तुरंत पैसे न भेजें।' },
      { en: 'Do NOT rush without speaking directly to the person.', hi: 'सीधे बात किए बिना जल्दबाजी में भुगतान न करें।' },
    ],
  },
  {
    id: 'courier_anydesk',
    icon: Package,
    badge: 'Smishing + AnyDesk',
    risk_score: 93,
    rule_en: 'Tiny ₹25 fee = card theft. AnyDesk = full phone hijack.',
    rule_hi: '₹25 का छोटा शुल्क = कार्ड चोरी। AnyDesk = पूरा फोन हैक।',
    safe_reply_en: 'Not clicking tracking links or installing AnyDesk. Checking official indiapost.gov.in directly.',
    safe_reply_hi: 'ट्रैकिंग लिंक या AnyDesk नहीं खोलूँगा। सीधे आधिकारिक indiapost.gov.in पर जांचूँगा।',
    title_en: '₹25 Courier / AnyDesk Trap',
    title_hi: '₹25 कूरियर व AnyDesk जाल',
    steps: [
      {
        screen_type: 'sms',
        app_name: 'Messages',
        sender: '+91-88991-00214',
        contact_tag: 'Unknown Number',
        time: '07:50 AM',
        content_en:
          'India Post: Package paused! Pay ₹25 redelivery fee OR install AnyDesk for instant support:',
        content_hi:
          'इंडिया पोस्ट: पार्सल रुका है! ₹25 शुल्क भरें या मदद के लिए AnyDesk इंस्टॉल करें:',
        link_preview: 'http://indiapost-track.xyz',
        hotspots: [
          {
            id: 'tinyfee',
            tag: 'Pay ₹25',
            en: 'Tiny ₹10–25 fee lowers your guard so you type your card number, CVV, and OTP.',
            hi: '₹10–25 की छोटी रकम इसलिए ताकि आप बिना शक किए कार्ड नंबर, CVV और OTP भर दें।',
          },
          {
            id: 'anydesk',
            tag: 'install AnyDesk',
            en: 'AnyDesk lets scammers watch your phone screen and read your bank OTPs live!',
            hi: 'AnyDesk से ठग आपके फोन की पूरी स्क्रीन और बैंक OTP लाइव देख सकते हैं!',
          },
        ],
        choices: [
          {
            id: 'pay_25',
            label_en: 'Pay ₹25 or install AnyDesk',
            label_hi: '₹25 भरें या AnyDesk डालें',
            safe: false,
            next_step: null,
            feedback_en: 'Trap triggered! Typing your card/OTP on the fake page or sharing AnyDesk compromised your bank.',
            feedback_hi: 'जाल में फंस गए! नकली पेज पर कार्ड/OTP डालने या AnyDesk से बैंक खाता खतरे में पड़ गया।',
          },
          {
            id: 'check_official',
            label_en: 'Check official indiapost.gov.in only',
            label_hi: 'केवल आधिकारिक indiapost.gov.in जांचें',
            safe: true,
            next_step: null,
            feedback_en: 'Safe! Official India Post never charges ₹25 via .xyz links or uses AnyDesk.',
            feedback_hi: 'सुरक्षित! असली इंडिया पोस्ट कभी .xyz लिंक पर ₹25 या AnyDesk नहीं मांगता।' ,
          },
        ],
      },
    ],
    how_to_know: [
      { en: 'Official India Post uses indiapost.gov.in, never .xyz or .click.', hi: 'असली इंडिया पोस्ट indiapost.gov.in का उपयोग करता है, .xyz का नहीं।' },
      { en: 'Screen-sharing apps (AnyDesk, TeamViewer, RustDesk) are never used by legitimate banks or couriers.', hi: 'कोई भी बैंक या कूरियर कभी AnyDesk/TeamViewer इंस्टॉल नहीं कराता।' },
    ],
    dos: [
      { en: 'Track parcels strictly inside your official shopping app or .gov.in website.', hi: 'पार्सल हमेशा आधिकारिक शॉपिंग ऐप या .gov.in वेबसाइट पर ही ट्रैक करें।' },
      { en: 'Uninstall remote-access apps immediately if anyone asked you to download one.', hi: 'यदि किसी के कहने पर रिमोट-एक्सेस ऐप डाला है तो तुरंत हटा दें।' },
    ],
    donts: [
      { en: 'Do NOT enter card details for tiny ₹10–25 redelivery fees on SMS links.', hi: 'SMS लिंक पर ₹10–25 के छोटे शुल्क के लिए कार्ड विवरण न भरें।' },
      { en: 'Do NOT share a 9-digit AnyDesk/TeamViewer code with any caller.', hi: 'किसी भी कॉलर को 9-अंकों का AnyDesk/TeamViewer कोड न बताएं।' },
    ],
  },
]

export default function VirtualLab() {
  const { t, i18n } = useTranslation()
  const isHi = i18n.language === 'hi'

  const [missionId, setMissionId] = useState(VIRTUAL_MISSIONS[0].id)
  const [stepIdx, setStepIdx] = useState(0)
  const [showXray, setShowXray] = useState(true)
  const [guardEnabled, setGuardEnabled] = useState(true)
  const [activeClue, setActiveClue] = useState(null)
  const [outcome, setOutcome] = useState(null)
  const [virtualBalance, setVirtualBalance] = useState(50000)
  const [clearedIds, setClearedIds] = useState([])
  const [callSeconds, setCallSeconds] = useState(24)
  const [sentReply, setSentReply] = useState('')

  const missionIdx = VIRTUAL_MISSIONS.findIndex((m) => m.id === missionId)
  const mission = VIRTUAL_MISSIONS[missionIdx >= 0 ? missionIdx : 0]
  const step = mission.steps[stepIdx] || mission.steps[0]

  useEffect(() => {
    if (step.screen_type !== 'call') return undefined
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [step.screen_type])

  const resetMission = (newId = missionId) => {
    setMissionId(newId)
    setStepIdx(0)
    setOutcome(null)
    setActiveClue(null)
    setShowXray(true)
    setSentReply('')
    setVirtualBalance(50000)
    setCallSeconds(24)
  }

  const handleChoice = (choice) => {
    if (choice.next_step !== null && choice.next_step !== undefined) {
      setStepIdx(choice.next_step)
      setActiveClue(null)
      setOutcome({ intermediate: true, safe: choice.safe, text_en: choice.feedback_en, text_hi: choice.feedback_hi })
      return
    }
    if (!choice.safe) {
      setVirtualBalance((b) => Math.max(5000, b - 45000))
    } else {
      setClearedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]))
    }
    setOutcome({ intermediate: false, safe: choice.safe, text_en: choice.feedback_en, text_hi: choice.feedback_hi })
  }

  const handleSendSafeReply = () => {
    const reply = isHi ? mission.safe_reply_hi : mission.safe_reply_en
    setSentReply(reply)
    setClearedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]))
    setOutcome({
      intermediate: false,
      safe: true,
      text_en: 'Cyber Shield Safe Reply used! You shut down the scammer cleanly without sharing any sensitive data.',
      text_hi: 'साइबर शील्ड सुरक्षित जवाब भेजा गया! आपने बिना कोई जानकारी दिए ठग को रोक दिया।',
    })
  }

  const nextMission = () => {
    const next = VIRTUAL_MISSIONS[(missionIdx + 1) % VIRTUAL_MISSIONS.length]
    resetMission(next.id)
  }

  const progressPct = Math.round((clearedIds.length / VIRTUAL_MISSIONS.length) * 100)
  const formattedCallTimer = `00:${String(callSeconds % 60).padStart(2, '0')}`

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('virtual.badge')}</span>
          </div>
          <h1 className="text-2xl font-bold text-white">{t('virtual.title')}</h1>
          <p className="text-sm text-slate-400 mt-1">{t('virtual.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setGuardEnabled((g) => !g)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              guardEnabled
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>{guardEnabled ? t('virtual.guardOn') : t('virtual.guardOff')}</span>
          </button>

          <div className="rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs">
            <span className="text-slate-400">{t('virtual.completedCount')}: </span>
            <strong className="text-cyan-300">
              {clearedIds.length}/{VIRTUAL_MISSIONS.length}
            </strong>
          </div>

          <div className="rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-xs">
            <span className="text-slate-400">{t('virtual.walletLabel')}: </span>
            <strong className={virtualBalance < 50000 ? 'text-rose-400' : 'text-emerald-400'}>
              ₹{virtualBalance.toLocaleString('en-IN')}
            </strong>
          </div>

          <button
            type="button"
            onClick={() => resetMission(mission.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('virtual.restart')}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
          style={{ width: `${Math.max(4, progressPct)}%` }}
        />
      </div>

      {/* 6 Fast Visual Mission Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {VIRTUAL_MISSIONS.map((m) => {
          const Icon = m.icon
          const active = m.id === mission.id
          const cleared = clearedIds.includes(m.id)
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => resetMission(m.id)}
              className={`text-left rounded-2xl p-3.5 border transition cursor-pointer ${
                active
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                {cleared ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <span className="text-[10px] text-cyan-300 font-semibold">15s</span>
                )}
              </div>
              <div className="font-bold text-xs leading-snug">
                {isHi ? m.title_hi : m.title_en}
              </div>
            </button>
          )
        })}
      </div>

      {/* 3-Second Rule Strip */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-cyan-500/10 to-slate-900 border border-amber-400/30 px-5 py-3.5 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-extrabold">
          <Zap className="h-3.5 w-3.5" />
          {t('virtual.quickRule')}
        </span>
        <span className="text-sm font-bold text-amber-100">
          {isHi ? mission.rule_hi : mission.rule_en}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Authentic Smartphone Chassis */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-[360px]">
            {/* Side hardware buttons */}
            <div className="hidden sm:block absolute -left-1.5 top-28 h-10 w-1 rounded-l bg-slate-700" />
            <div className="hidden sm:block absolute -left-1.5 top-42 h-12 w-1 rounded-l bg-slate-700" />
            <div className="hidden sm:block absolute -right-1.5 top-36 h-16 w-1 rounded-r bg-slate-700" />

            <div className="rounded-[2.8rem] bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 p-2.5 shadow-2xl border border-slate-700/80">
              <div className="rounded-[2.2rem] bg-[#060b14] overflow-hidden border border-slate-800 flex flex-col">
                {/* OS Status Bar + Dynamic Island */}
                <div className="px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-semibold text-slate-200 bg-slate-950/90">
                  <span>07:50</span>
                  <div className="h-5 w-24 rounded-full bg-black border border-slate-800 flex items-center justify-end px-2">
                    <span className="h-2 w-2 rounded-full bg-slate-800 border border-cyan-900" />
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Signal className="h-3 w-3" />
                    <Wifi className="h-3 w-3" />
                    <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                </div>

                {/* Live Cyber Shield Background Guard Overlay inside Phone */}
                {guardEnabled && (
                  <div className="mx-3 mt-1 mb-2 rounded-xl bg-rose-950/90 border border-rose-400/60 px-3 py-2 shadow-lg">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-rose-200">
                        <ShieldAlert className="h-3.5 w-3.5 text-rose-400 animate-pulse" />
                        {t('virtual.guardToast')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                        {mission.risk_score}/100 FRAUD
                      </span>
                    </div>
                  </div>
                )}

                {/* App Header Bar */}
                <div
                  className={`px-4 py-2.5 flex items-center justify-between border-y border-slate-800/80 ${
                    step.screen_type === 'whatsapp'
                      ? 'bg-[#075e54] text-white'
                      : step.screen_type === 'upi'
                      ? 'bg-[#4c1d95] text-white'
                      : step.screen_type === 'browser'
                      ? 'bg-slate-900 text-slate-100'
                      : step.screen_type === 'call'
                      ? 'bg-rose-950 text-rose-100'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-black/30 flex items-center justify-center text-xs font-bold shrink-0">
                      {step.screen_type === 'call' ? (
                        <Video className="h-4 w-4 text-rose-300" />
                      ) : step.screen_type === 'browser' ? (
                        <AlertTriangle className="h-4 w-4 text-amber-300" />
                      ) : (
                        step.sender.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{step.sender}</div>
                      <div className="text-[10px] opacity-80 truncate">
                        {step.app_name} • {step.screen_type === 'call' ? formattedCallTimer : step.contact_tag}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] opacity-80 shrink-0">
                    {stepIdx + 1}/{mission.steps.length}
                  </span>
                </div>

                {/* App Screen Body */}
                <div
                  className={`p-3.5 space-y-3 min-h-[260px] ${
                    step.screen_type === 'whatsapp'
                      ? 'bg-[#0b141a]'
                      : step.screen_type === 'call'
                      ? 'bg-gradient-to-b from-slate-950 via-rose-950/30 to-slate-950'
                      : 'bg-[#080d18]'
                  }`}
                >
                  {step.screen_type === 'browser' && (
                    <div className="rounded-lg bg-slate-900 border border-rose-500/40 px-2.5 py-1.5 flex items-center gap-2 text-[11px]">
                      <span className="text-rose-400 font-bold">⚠ Not Secure</span>
                      <span className="text-slate-300 font-mono truncate">{step.sender}</span>
                    </div>
                  )}

                  {step.screen_type === 'call' && (
                    <div className="flex flex-col items-center py-2 space-y-1.5">
                      <div className="h-14 w-14 rounded-full bg-rose-500/20 border-2 border-rose-400 flex items-center justify-center animate-pulse">
                        <PhoneIncoming className="h-7 w-7 text-rose-300" />
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-[10px] font-bold text-rose-200">
                        FAKE POLICE / CUSTOMS VIDEO
                      </span>
                    </div>
                  )}

                  {/* Message / App Content Bubble */}
                  <div
                    className={`rounded-2xl p-3 text-xs sm:text-sm leading-relaxed border ${
                      step.screen_type === 'whatsapp'
                        ? 'bg-[#1f2c34] border-slate-700/70 text-slate-100 rounded-tl-sm'
                        : step.screen_type === 'upi'
                        ? 'bg-violet-950/40 border-violet-500/40 text-white text-center'
                        : 'bg-slate-900 border-slate-800 text-slate-100'
                    }`}
                  >
                    <p>{isHi ? step.content_hi : step.content_en}</p>

                    {step.link_preview && (
                      <div className="mt-2 rounded-lg bg-slate-950 border border-rose-500/40 px-2.5 py-1.5 text-[11px] font-mono text-rose-300 break-all">
                        🔗 {step.link_preview}
                      </div>
                    )}

                    {step.has_qr && (
                      <div className="mt-2.5 rounded-xl bg-white p-2.5 text-slate-900 flex items-center gap-3">
                        <QrCode className="h-12 w-12 text-slate-900 shrink-0" />
                        <div className="text-[11px] leading-tight">
                          <div className="font-extrabold">PhonePe / UPI QR</div>
                          <div className="text-rose-600 font-bold">Scan = PAY ₹4,500</div>
                        </div>
                      </div>
                    )}

                    {step.has_bait && (
                      <div className="mt-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1.5 text-[11px] text-emerald-200 font-semibold">
                        ✓ Credited ₹150.00 (Trust Bait) → Now asking ₹2,000 deposit!
                      </div>
                    )}

                    {step.screen_type === 'browser' && (
                      <div className="mt-2.5 space-y-1.5 text-[11px]">
                        <div className="rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-slate-400">
                          Card: XXXX - XXXX - XXXX - 4821
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-rose-300">
                            CVV: •••
                          </div>
                          <div className="rounded bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-rose-300">
                            OTP: ••••••
                          </div>
                        </div>
                      </div>
                    )}

                    {step.screen_type === 'upi' && (
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-center gap-2">
                          {[0, 1, 2, 3, 4, 5].map((d) => (
                            <span
                              key={d}
                              className="h-3.5 w-3.5 rounded-full border border-amber-400 bg-amber-400/20"
                            />
                          ))}
                        </div>
                        <div className="text-[10px] font-bold text-rose-300">
                          ⚠ DEBITING BANK A/C XX4821
                        </div>
                      </div>
                    )}

                    <div className="mt-1.5 text-right text-[10px] text-slate-400">
                      {step.time}
                    </div>
                  </div>

                  {/* User Sent Safe Reply Bubble */}
                  {sentReply && (
                    <div className="ml-6 rounded-2xl rounded-tr-sm bg-emerald-700/80 border border-emerald-500/50 p-2.5 text-xs text-white">
                      {sentReply}
                    </div>
                  )}

                  {step.screen_type === 'call' && (
                    <div className="flex items-center justify-center gap-5 pt-1">
                      <span className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                        <MicOff className="h-4 w-4" />
                      </span>
                      <button
                        type="button"
                        onClick={() => handleChoice(step.choices[1])}
                        className="h-10 w-10 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center text-white shadow-lg cursor-pointer"
                        title="Hang up"
                      >
                        <PhoneOff className="h-4 w-4" />
                      </button>
                      <span className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-300">
                        <Volume2 className="h-4 w-4" />
                      </span>
                    </div>
                  )}

                  {/* Tappable Red Flag Hotspots */}
                  {showXray && step.hotspots && (
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        {t('virtual.tapClues')}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {step.hotspots.map((spot) => {
                          const selected = activeClue?.id === spot.id
                          return (
                            <button
                              key={spot.id}
                              type="button"
                              onClick={() => setActiveClue(selected ? null : spot)}
                              className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                                selected
                                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                                  : 'bg-amber-500/20 text-amber-200 border-amber-400/50 hover:bg-amber-500/30 animate-pulse'
                              }`}
                            >
                              🔍 {spot.tag}
                            </button>
                          )
                        })}
                      </div>
                      {activeClue && (
                        <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-2 text-[11px] text-amber-100 flex items-start gap-2">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{isHi ? activeClue.hi : activeClue.en}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Dock at Bottom of Phone */}
                <div className="p-3.5 bg-slate-950 border-t border-slate-800 space-y-2">
                  {(!outcome || outcome.intermediate) && (
                    <>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {t('virtual.chooseAction')}
                      </div>
                      {step.choices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleChoice(choice)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500/50 text-xs font-semibold text-white transition cursor-pointer"
                        >
                          {isHi ? choice.label_hi : choice.label_en}
                        </button>
                      ))}
                    </>
                  )}

                  {guardEnabled && !sentReply && (!outcome || outcome.intermediate) && (
                    <button
                      type="button"
                      onClick={handleSendSafeReply}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{t('virtual.copyReply')}</span>
                    </button>
                  )}

                  {/* Phone Home Indicator Bar */}
                  <div className="pt-1 flex justify-center">
                    <div className="h-1 w-28 rounded-full bg-slate-700" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Outcome + Suggested Reply + How To Know + DOs/DON'Ts */}
        <div className="lg:col-span-7 space-y-5">
          {outcome && (
            <div
              className={`rounded-2xl border p-5 space-y-3 ${
                outcome.safe
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-rose-500/10 border-rose-500/40'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-base">
                  {outcome.safe ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-rose-400" />
                  )}
                  <span className={outcome.safe ? 'text-emerald-200' : 'text-rose-200'}>
                    {outcome.safe ? t('virtual.safeOutcome') : t('virtual.scamOutcome')}
                  </span>
                </div>

                {!outcome.intermediate && (
                  <div className="flex gap-2">
                    {!outcome.safe && (
                      <button
                        type="button"
                        onClick={() => resetMission(mission.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t('virtual.trySafe')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={nextMission}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      <span>{t('virtual.nextMission')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-100 leading-relaxed">
                {isHi ? outcome.text_hi : outcome.text_en}
              </p>
            </div>
          )}

          {guardEnabled && (
            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/30 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  {t('virtual.safeReplyLabel')}
                </span>
                <Lock className="h-3.5 w-3.5 text-slate-500" />
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs sm:text-sm text-emerald-200">
                "{isHi ? mission.safe_reply_hi : mission.safe_reply_en}"
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              {outcome && !outcome.safe ? (
                <ShieldAlert className="h-5 w-5 text-amber-400" />
              ) : (
                <ShieldCheck className="h-5 w-5 text-cyan-400" />
              )}
              <h2 className="text-base font-bold text-white">{t('virtual.howToKnowTitle')}</h2>
            </div>

            <div className="space-y-2">
              {mission.how_to_know.map((pt, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs sm:text-sm text-slate-200"
                >
                  <span className="h-5 w-5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{isHi ? pt.hi : pt.en}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6">
            <DosAndDontsCard dos={mission.dos} donts={mission.donts} />
          </div>
        </div>
      </div>
    </div>
  )
}
