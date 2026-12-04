// Local fallback dataset & heuristic engine so all 4 Cyber Shield modules
// stay 100% functional even if the FastAPI server has not been started yet.

const LOCAL_SCENARIOS = [
  {
    id: 1,
    slug: 'fake-bank-kyc-sms',
    title_en: 'Urgent Bank KYC Suspension SMS',
    title_hi: 'तत्काल बैंक KYC निलंबन SMS',
    category: 'phishing',
    difficulty: 'beginner',
    channel: 'SMS',
    sender: '+91-98110-44219 (Personal Mobile)',
    message_en:
      'ALERT: Your SBI bank account will be blocked today at 6 PM! Update your PAN & KYC immediately at http://sbi-kyc-update.xyz/verify to avoid freeze.',
    message_hi:
      'चेतावनी: आपका SBI बैंक खाता आज शाम 6 बजे बंद कर दिया जाएगा! खाता चालू रखने के लिए तुरंत http://sbi-kyc-update.xyz/verify पर PAN और KYC अपडेट करें।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'urgency', en: "Creates panic with 'blocked today at 6 PM'", hi: "'आज शाम 6 बजे बंद' जैसा डर और जल्दबाजी का दबाव" },
      { id: 'fake_domain', en: 'Non-official .xyz domain impersonating SBI', hi: 'SBI की नकल करने वाला नकली .xyz डोमेन' },
      { id: 'personal_number', en: 'Sent from a 10-digit mobile number instead of official bank header', hi: 'आधिकारिक बैंक हेडर के बजाय सामान्य मोबाइल नंबर से भेजा गया' },
    ],
    explanation_en: 'Banks never threaten instant account closure via personal mobile numbers or ask you to submit KYC on third-party .xyz links.',
    explanation_hi: 'बैंक कभी भी व्यक्तिगत मोबाइल नंबर से खाता बंद करने की धमकी नहीं देते और न ही .xyz जैसे बाहरी लिंक पर KYC मांगते हैं।',
    safety_tip_en: 'Always open your official YONO/bank app or visit a branch directly to check KYC status.',
    safety_tip_hi: 'KYC की स्थिति जांचने के लिए हमेशा आधिकारिक बैंक ऐप खोलें या शाखा में जाएं।',
    xp_reward: 25,
  },
  {
    id: 2,
    slug: 'olx-upi-qr-refund',
    title_en: 'OLX Buyer QR Code Payment Trap',
    title_hi: 'OLX खरीदार QR कोड भुगतान जाल',
    category: 'upi_otp',
    difficulty: 'beginner',
    channel: 'WhatsApp',
    sender: 'Rohan Buyer (+91-87654-33102)',
    message_en:
      'Hi! I want to buy your study table for Rs 4,500. I am sending a PhonePe QR code — scan it and enter your UPI PIN so the Rs 4,500 gets credited to your bank.',
    message_hi:
      'नमस्ते! मैं आपकी स्टडी टेबल ₹4,500 में खरीदना चाहता हूँ। मैं एक PhonePe QR कोड भेज रहा हूँ — इसे स्कैन करें और अपना UPI PIN डालें ताकि पैसे आपके खाते में आ जाएं।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'pin_to_receive', en: 'Asks you to enter UPI PIN to RECEIVE money', hi: 'पैसे प्राप्त करने के लिए UPI PIN डालने को कहा जा रहा है' },
      { id: 'qr_scan', en: 'Scanning a QR code sends money OUT, never brings money IN', hi: 'QR कोड स्कैन करने से पैसे कटते हैं, खाते में आते नहीं हैं' },
    ],
    explanation_en: 'In UPI, scanning a QR code and entering your UPI PIN ALWAYS authorizes an outgoing payment. Receiving money never requires a PIN.',
    explanation_hi: 'UPI में QR कोड स्कैन करना और PIN डालना हमेशा पैसे भेजने के लिए होता है। पैसे प्राप्त करने के लिए कभी PIN नहीं लगता।',
    safety_tip_en: 'Never scan a QR code or enter your UPI PIN when someone claims they are paying you.',
    safety_tip_hi: 'जब कोई आपको पैसे भेजने का दावा करे, तो कभी भी QR कोड स्कैन न करें और न ही UPI PIN डालें।',
    xp_reward: 30,
  },
  {
    id: 3,
    slug: 'legitimate-bank-otp-alert',
    title_en: 'Standard Login OTP Security Alert',
    title_hi: 'सामान्य लॉगिन OTP सुरक्षा अलर्ट',
    category: 'upi_otp',
    difficulty: 'intermediate',
    channel: 'SMS',
    sender: 'AD-SBIBNK',
    message_en:
      'Your OTP for login to SBI NetBanking is 482910. Valid for 5 mins. Do NOT share this OTP with anyone including bank staff. If not you, call 1800112211.',
    message_hi:
      'SBI नेटबैंकिंग लॉगिन के लिए आपका OTP 482910 है। यह 5 मिनट के लिए मान्य है। इसे बैंक कर्मचारी सहित किसी के साथ साझा न करें। यदि यह आपने नहीं किया, तो 1800112211 पर कॉल करें।',
    correct_answer: 'safe',
    red_flags: [
      { id: 'no_link', en: 'Contains no suspicious external link', hi: 'कोई संदिग्ध बाहरी लिंक नहीं है' },
      { id: 'warning_included', en: 'Explicitly warns never to share the OTP', hi: 'स्पष्ट रूप से चेतावनी दी गई है कि OTP साझा न करें' },
      { id: 'official_header', en: 'Official alphanumeric sender ID and toll-free helpline', hi: 'आधिकारिक सेंडर ID और टोल-फ्री हेल्पलाइन' },
    ],
    explanation_en: 'This is a genuine transactional security alert. It contains no phishing link and explicitly warns against sharing the OTP.',
    explanation_hi: 'यह एक वास्तविक सुरक्षा अलर्ट है। इसमें कोई फिशिंग लिंक नहीं है और यह स्पष्ट रूप से OTP साझा न करने की सलाह देता है।',
    safety_tip_en: 'Even for legitimate alerts, if YOU did not initiate the login, immediately change your password and alert your bank.',
    safety_tip_hi: 'यदि आपने यह लॉगिन शुरू नहीं किया है, तो तुरंत अपना पासवर्ड बदलें और बैंक को सूचित करें।',
    xp_reward: 30,
  },
  {
    id: 4,
    slug: 'telegram-youtube-task-job',
    title_en: 'Work-From-Home YouTube Like Job Offer',
    title_hi: 'घर बैठे YouTube लाइक करने वाली नौकरी',
    category: 'job_scam',
    difficulty: 'beginner',
    channel: 'WhatsApp',
    sender: '+44-7911-123456 (International)',
    message_en:
      'Part-time job! Earn Rs 3,000 - Rs 8,000 daily by liking YouTube videos. No experience needed. Message our HR on Telegram @hr_fast_earn and pay Rs 500 refundable activation fee.',
    message_hi:
      'पार्ट-टाइम नौकरी! YouTube वीडियो लाइक करके रोज़ ₹3,000 - ₹8,000 कमाएं। कोई अनुभव नहीं चाहिए। Telegram @hr_fast_earn पर जुड़ें और ₹500 रिफंडेबल फीस भरें।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'unrealistic_pay', en: 'Promises Rs 3,000-8,000/day for simple clicks', hi: 'सिर्फ वीडियो लाइक करने के लिए रोज़ ₹3,000-8,000 का अवास्तविक लालच' },
      { id: 'upfront_fee', en: 'Demands Rs 500 activation/registration deposit', hi: '₹500 एक्टिवेशन/रजिस्ट्रेशन फीस की मांग' },
      { id: 'telegram_move', en: 'Moves conversation to anonymous Telegram handle', hi: 'गुमनाम Telegram हैंडल पर बात करने के लिए कहना' },
    ],
    explanation_en: 'Task scams hook victims with small initial payouts and then trap them into depositing larger sums before disappearing.',
    explanation_hi: 'टास्क स्कैम में पहले छोटे पैसे देकर भरोसा जीता जाता है और फिर बड़ी रकम जमा करवाकर ठगी की जाती है।',
    safety_tip_en: 'Real employers pay salaries to you — they never ask you to deposit money to unlock work.',
    safety_tip_hi: 'असली नियोक्ता आपको वेतन देते हैं, काम शुरू करने के लिए कभी पैसे जमा करने को नहीं कहते।',
    xp_reward: 25,
  },
  {
    id: 5,
    slug: 'customs-parcel-digital-arrest',
    title_en: "Fake Customs Parcel & 'Digital Arrest' Call",
    title_hi: "नकली कस्टम्स पार्सल और 'डिजिटल अरेस्ट' कॉल",
    category: 'parcel_impersonation',
    difficulty: 'advanced',
    channel: 'Call / Video',
    sender: 'Unknown +91-99001-77112',
    message_en:
      "Your FedEx parcel to Thailand containing illegal passports was seized by Mumbai Customs. Stay on Skype video call for 'Digital Arrest' verification and transfer Rs 45,000 clearance bond.",
    message_hi:
      "थाईलैंड जा रहा आपका FedEx पार्सल मुंबई कस्टम्स ने जब्त किया है जिसमें अवैध पासपोर्ट मिले हैं। 'डिजिटल अरेस्ट' जांच के लिए Skype वीडियो कॉल पर रहें और ₹45,000 ट्रांसफर करें।",
    correct_answer: 'scam',
    red_flags: [
      { id: 'digital_arrest', en: "'Digital Arrest' does not exist in Indian law", hi: "भारतीय कानून में 'डिजिटल अरेस्ट' नाम की कोई प्रक्रिया नहीं है" },
      { id: 'skype_video', en: 'Police/Customs never interrogate over Skype or demand money transfers', hi: 'पुलिस या कस्टम्स कभी Skype पर जांच नहीं करते और न ही पैसे मांगते हैं' },
    ],
    explanation_en: "Indian law enforcement agencies NEVER conduct 'digital arrests' over video calls or ask citizens to transfer money to clear their name.",
    explanation_hi: "भारतीय पुलिस, CBI या कस्टम्स कभी वीडियो कॉल पर 'डिजिटल अरेस्ट' नहीं करते और न ही जांच से बचने के लिए पैसे मांगते हैं।",
    safety_tip_en: 'Hang up immediately, do not pay anything, and report the caller at 1930 or cybercrime.gov.in.',
    safety_tip_hi: 'तुरंत कॉल काटें, कोई भुगतान न करें और 1930 या cybercrime.gov.in पर शिकायत दर्ज करें।',
    xp_reward: 40,
  },
  {
    id: 6,
    slug: 'electricity-disconnection-anydesk',
    title_en: 'Electricity Disconnection & AnyDesk Scam',
    title_hi: 'बिजली कटने और AnyDesk ऐप का स्कैम',
    category: 'phishing',
    difficulty: 'intermediate',
    channel: 'SMS',
    sender: '+91-70019-28374',
    message_en:
      'Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because previous month bill was not updated. Call officer immediately & install AnyDesk for quick verification.',
    message_hi:
      'प्रिय उपभोक्ता, पिछले महीने का बिल अपडेट न होने के कारण आज रात 9:30 बजे आपकी बिजली काट दी जाएगी। तुरंत अधिकारी को कॉल करें और सत्यापन के लिए AnyDesk इंस्टॉल करें।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'anydesk', en: 'Asks to install AnyDesk screen-sharing app', hi: 'AnyDesk स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को कहा जा रहा है' },
      { id: 'night_threat', en: 'Same-night disconnection threat creates panic', hi: 'उसी रात बिजली कटने की धमकी देकर घबराहट पैदा करना' },
    ],
    explanation_en:
      'Once you install AnyDesk or TeamViewer and share the 9-digit code, scammers see your screen, capture OTPs, and drain your banking apps.',
    explanation_hi:
      'AnyDesk या TeamViewer इंस्टॉल करके कोड देने पर स्कैमर आपके फोन की स्क्रीन देख सकते हैं और OTP चुराकर बैंक खाता खाली कर सकते हैं।',
    safety_tip_en: 'Check your electricity bill status exclusively inside official utility portals or UPI bill-pay apps.',
    safety_tip_hi: 'बिजली बिल की जांच हमेशा आधिकारिक बिजली बोर्ड पोर्टल या भरोसेमंद UPI बिल ऐप में ही करें।',
    xp_reward: 35,
  },
  {
    id: 7,
    slug: 'india-post-redelivery-fee',
    title_en: 'Rs 25 Courier Address Update Fee',
    title_hi: '₹25 कूरियर पता अपडेट शुल्क मैसेज',
    category: 'parcel_impersonation',
    difficulty: 'intermediate',
    channel: 'SMS',
    sender: '+91-88991-00214',
    message_en:
      'India Post: Your parcel could not be delivered due to incomplete address. Update address and pay Rs 25 redelivery fee within 12 hours at http://indiapost-track.xyz',
    message_hi:
      'इंडिया पोस्ट: अधूरे पते के कारण आपका पार्सल डिलीवर नहीं हो सका। 12 घंटे के भीतर http://indiapost-track.xyz पर पता अपडेट करें और ₹25 शुल्क भरें।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'fake_indiapost', en: 'Official India Post uses indiapost.gov.in, not .xyz', hi: 'असली इंडिया पोस्ट indiapost.gov.in का उपयोग करता है, .xyz का नहीं' },
      { id: 'small_fee_trap', en: 'Small Rs 25 fee tricks victims into entering card/CVV details', hi: '₹25 की छोटी रकम के बहाने कार्ड/CVV की जानकारी चुराई जाती है' },
    ],
    explanation_en:
      'Smishing campaigns ask for a tiny fee like Rs 10-25 so users lower their guard and type their debit/credit card number, CVV, and OTP onto a phishing page.',
    explanation_hi:
      '₹10-25 जैसी छोटी रकम मांगकर लोगों का शक कम किया जाता है, ताकि वे नकली पेज पर अपना कार्ड नंबर, CVV और OTP दर्ज कर दें।',
    safety_tip_en: 'Only track packages on the official courier website (ending in .gov.in for India Post) or shopping app.',
    safety_tip_hi: 'पार्सल हमेशा आधिकारिक वेबसाइट (इंडिया पोस्ट के लिए .gov.in) या शॉपिंग ऐप पर ही ट्रैक करें।',
    xp_reward: 30,
  },
  {
    id: 8,
    slug: 'friend-whatsapp-hospital-emergency',
    title_en: 'Hacked Friend Emergency Money Request',
    title_hi: 'परिचित के नाम से आपातकालीन पैसे की मांग',
    category: 'social_lottery',
    difficulty: 'advanced',
    channel: 'WhatsApp',
    sender: 'Unknown New Number',
    message_en:
      "Hey, it's Aman! My phone fell and broke, texting from a friend's number. Need Rs 12,000 urgently for hospital bill. My UPI isn't working — send to this QR/UPI ID fast, will return tonight!",
    message_hi:
      'अरे मैं अमन बोल रहा हूँ! मेरा फोन टूट गया है, दोस्त के नंबर से मैसेज कर रहा हूँ। अस्पताल के बिल के लिए तुरंत ₹12,000 चाहिए। इस नए UPI पर भेज दो, रात को वापस कर दूँगा!',
    correct_answer: 'scam',
    red_flags: [
      { id: 'new_number_excuse', en: 'Claims phone broke to explain unknown number and avoid voice verification', hi: 'नए नंबर से मैसेज करने और कॉल न उठाने के लिए फोन टूटने का बहाना' },
      { id: 'third_party_upi', en: 'Asks to send money urgently to an unfamiliar UPI ID', hi: 'जल्दबाजी में किसी अनजान UPI ID पर पैसे भेजने की मांग' },
    ],
    explanation_en: "Impersonation scams exploit emotional urgency ('hospital emergency') using stolen profile photos or hacked accounts.",
    explanation_hi: "इमोशनल स्कैम में 'अस्पताल की इमरजेंसी' जैसी स्थिति बताकर और परिचित की फोटो लगाकर तुरंत पैसे मंगाए जाते हैं।",
    safety_tip_en: 'Always call the person on their original saved number (or speak via voice) before sending emergency money.',
    safety_tip_hi: 'आपातकालीन पैसे भेजने से पहले हमेशा उनके पुराने सेव किए गए नंबर पर कॉल करके आवाज से पुष्टि करें।',
    xp_reward: 35,
  },
  {
    id: 9,
    slug: 'legitimate-college-workshop-notice',
    title_en: 'Official Campus Cyber Workshop Reminder',
    title_hi: 'आधिकारिक कॉलेज साइबर कार्यशाला सूचना',
    category: 'social_lottery',
    difficulty: 'beginner',
    channel: 'Email / Notice',
    sender: 'nss-cell@university.edu.in',
    message_en:
      'Reminder: Community Cyber Safety Awareness Camp starts tomorrow at 10:00 AM in Seminar Hall B. Entry is free with student ID. No registration fee or OTP required.',
    message_hi:
      'अनुस्मारक: सामुदायिक साइबर सुरक्षा जागरूकता शिविर कल सुबह 10:00 बजे सेमिनार हॉल B में शुरू होगा। छात्र ID के साथ प्रवेश निःशुल्क है। कोई शुल्क या OTP आवश्यक नहीं है।',
    correct_answer: 'safe',
    red_flags: [
      { id: 'edu_domain', en: 'Sent from official .edu.in institutional address', hi: 'आधिकारिक .edu.in संस्थान के ईमेल से भेजा गया' },
      { id: 'no_money_or_link', en: 'No payment request, no urgency threat, no suspicious external link', hi: 'कोई भुगतान मांग, धमकी या संदिग्ध बाहरी लिंक नहीं है' },
    ],
    explanation_en: 'This notice comes from an institutional address, asks for zero money or credentials, and simply provides schedule details.',
    explanation_hi: 'यह सूचना आधिकारिक शैक्षणिक पते से आई है और इसमें न कोई पैसा मांगा गया है न ही कोई संदिग्ध लिंक है।',
    safety_tip_en: 'Legitimate campus or community events never ask for bank OTPs or UPI transfers in notices.',
    safety_tip_hi: 'असली कॉलेज या सामुदायिक कार्यक्रम कभी भी नोटिस में बैंक OTP या UPI ट्रांसफर नहीं मांगते।',
    xp_reward: 20,
  },
  {
    id: 10,
    slug: 'internship-security-deposit-scam',
    title_en: 'Fake Paid Internship Laptop Deposit',
    title_hi: 'फर्जी पेड इंटर्नशिप लैपटॉप सिक्योरिटी डिपॉजिट',
    category: 'job_scam',
    difficulty: 'intermediate',
    channel: 'Email',
    sender: 'hr-careers@tcs-hiring-portal.xyz',
    message_en:
      'Congratulations! You are shortlisted for our Summer Paid Internship (Stipend Rs 25,000/month). Pay Rs 2,500 refundable laptop dispatch fee within 2 hours to confirm your offer letter.',
    message_hi:
      'बधाई हो! आपको हमारी समर पेड इंटर्नशिप (₹25,000/माह) के लिए चुना गया है। ऑफर लेटर पक्का करने के लिए 2 घंटे के भीतर ₹2,500 रिफंडेबल लैपटॉप डिस्पैच फीस जमा करें।',
    correct_answer: 'scam',
    red_flags: [
      { id: 'lookalike_hr_domain', en: "Spoofed HR domain 'tcs-hiring-portal.xyz' instead of official company domain", hi: "आधिकारिक कंपनी डोमेन के बजाय नकली 'tcs-hiring-portal.xyz' डोमेन" },
      { id: 'laptop_deposit', en: "Asks candidates to pay a 'refundable laptop/ID fee' in 2 hours", hi: "2 घंटे में 'रिफंडेबल लैपटॉप फीस' जमा करने का दबाव" },
    ],
    explanation_en: 'Students and freshers are prime targets for fake internship offer letters demanding security deposits for laptops, ID cards, or training.',
    explanation_hi: 'छात्रों को अक्सर नकली ऑफर लेटर भेजकर लैपटॉप, ID कार्ड या ट्रेनिंग फीस के नाम पर ठगा जाता है।',
    safety_tip_en: "Verify job/internship offers exclusively on the company's official career portal (e.g. tcs.com/careers).",
    safety_tip_hi: 'नौकरी या इंटर्नशिप ऑफर की पुष्टि केवल कंपनी के आधिकारिक करियर पोर्टल पर ही करें।',
    xp_reward: 35,
  },
]

const LOCAL_MODULES = [
  {
    id: 1,
    slug: 'phishing-and-fake-kyc',
    title_en: 'Phishing Attacks & Fake KYC Links',
    title_hi: 'फिशिंग हमले और नकली KYC लिंक',
    description_en: 'Learn how scammers spoof banks, electricity boards, and government portals using lookalike URLs and fear tactics.',
    description_hi: 'जानें कि स्कैमर्स नकली लिंक और डर दिखाकर बैंक, बिजली विभाग और सरकारी पोर्टल की नकल कैसे करते हैं।',
    category: 'phishing',
    difficulty: 'Beginner',
    duration_mins: 8,
    xp_reward: 50,
    content: {
      key_points: [
        {
          title_en: '1. Anatomy of a Phishing Link',
          title_hi: '1. फिशिंग लिंक की पहचान',
          body_en: 'Scammers register lookalike domains such as sbi-kyc-update.xyz or bit.ly short links instead of official .co.in / .gov.in addresses.',
          body_hi: 'स्कैमर्स आधिकारिक .co.in या .gov.in वेबसाइट के बजाय sbi-kyc-update.xyz जैसे मिलते-जुलते डोमेन या शॉर्ट लिंक का उपयोग करते हैं।',
        },
        {
          title_en: '2. Manufactured Urgency',
          title_hi: '2. कृत्रिम जल्दबाजी और डर',
          body_en: "Phrases like 'account blocked tonight' push victims to click before thinking.",
          body_hi: "'आज रात खाता बंद हो जाएगा' जैसी बातें आपको सोचने का मौका दिए बिना क्लिक करने के लिए मजबूर करती हैं।",
        },
      ],
      checklist: [
        { en: "Inspect the exact domain before the first '/'", hi: "पहले '/' से ठीक पहले वाले मुख्य डोमेन की जांच करें" },
        { en: 'Ignore KYC threats from 10-digit mobile numbers', hi: '10 अंकों के निजी मोबाइल नंबर से आई KYC धमकी पर भरोसा न करें' },
      ],
    },
    dos: [
      { en: 'Open your official bank/utility app directly to check account status.', hi: 'खाते की स्थिति जांचने के लिए सीधे आधिकारिक बैंक/बिजली ऐप खोलें।' },
      { en: 'Verify the exact domain ending (.gov.in, .co.in) before entering any data.', hi: 'जानकारी भरने से पहले सही डोमेन (.gov.in, .co.in) अवश्य जांचें।' },
    ],
    donts: [
      { en: 'Do NOT click KYC links in SMS/WhatsApp messages.', hi: 'SMS या WhatsApp में आए KYC लिंक पर क्लिक न करें।' },
      { en: 'Do NOT install AnyDesk, TeamViewer, or unknown APK files.', hi: 'AnyDesk, TeamViewer या अनजान APK फाइल इंस्टॉल न करें।' },
    ],
    quiz: [
      {
        id: 'q1',
        question_en: 'Which domain is most likely an authentic Government of India portal?',
        question_hi: 'इनमें से कौन-सा डोमेन भारत सरकार का आधिकारिक पोर्टल है?',
        options_en: ['http://uidai-kyc-update.xyz', 'https://myaadhaar.uidai.gov.in', 'http://aadhaar-fast-link.top', 'https://bit.ly/gov-kyc'],
        options_hi: ['http://uidai-kyc-update.xyz', 'https://myaadhaar.uidai.gov.in', 'http://aadhaar-fast-link.top', 'https://bit.ly/gov-kyc'],
        correct_index: 1,
      },
      {
        id: 'q2',
        question_en: 'An SMS claims electricity will be cut tonight and asks to install AnyDesk. What should you do?',
        question_hi: 'SMS में आज रात बिजली कटने की बात कहकर AnyDesk इंस्टॉल करने को कहा गया है। क्या करें?',
        options_en: ['Install AnyDesk quickly', 'Call the personal number in the SMS', 'Ignore it and check your official utility app', 'Share debit card details'],
        options_hi: ['जल्दी AnyDesk इंस्टॉल करें', 'SMS के निजी नंबर पर कॉल करें', 'अनदेखा करें और आधिकारिक बिजली ऐप पर बिल जांचें', 'डेबिट कार्ड विवरण दें'],
        correct_index: 2,
      },
    ],
  },
  {
    id: 2,
    slug: 'upi-qr-and-otp-fraud',
    title_en: 'UPI, QR Code & OTP Fraud Prevention',
    title_hi: 'UPI, QR कोड और OTP धोखाधड़ी से बचाव',
    description_en: 'Master the golden rule of UPI: PINs and QR scans are strictly for sending money, never for receiving refunds.',
    description_hi: 'UPI का सुनहरा नियम समझें: UPI PIN और QR स्कैन केवल पैसे भेजने के लिए होते हैं, प्राप्त करने के लिए नहीं।',
    category: 'upi_otp',
    difficulty: 'Beginner',
    duration_mins: 7,
    xp_reward: 50,
    content: {
      key_points: [
        {
          title_en: '1. The Golden Rule of UPI PIN',
          title_hi: '1. UPI PIN का सुनहरा नियम',
          body_en: 'You NEVER need to enter your UPI PIN or scan a QR code to receive money or cashback.',
          body_hi: 'पैसे, रिफंड या कैशबैक प्राप्त करने के लिए कभी भी UPI PIN डालने या QR स्कैन करने की जरूरत नहीं होती।',
        },
      ],
      checklist: [
        { en: "Read UPI prompts carefully: 'Pay to' means money leaves your account", hi: "UPI स्क्रीन ध्यान से पढ़ें: 'Pay to' का अर्थ है पैसे कटेंगे" },
      ],
    },
    dos: [
      { en: 'Check your real bank statement before trusting any credit message.', hi: 'किसी भी पैसे आने के दावे पर भरोसा करने से पहले बैंक स्टेटमेंट जांचें।' },
      { en: 'Report unauthorized UPI debits immediately on 1930.', hi: 'अनधिकृत UPI कटौती की तुरंत 1930 पर रिपोर्ट करें।' },
    ],
    donts: [
      { en: 'Do NOT enter UPI PIN or scan QR to receive payments or refunds.', hi: 'पैसे या रिफंड पाने के लिए कभी UPI PIN न डालें और न QR स्कैन करें।' },
      { en: 'Do NOT share 4/6-digit OTPs with anyone claiming to be support.', hi: 'सपोर्ट स्टाफ बताने वाले किसी भी व्यक्ति को OTP न बताएं।' },
    ],
    quiz: [
      {
        id: 'q1',
        question_en: 'If a buyer sends a QR code and asks for your UPI PIN to pay you Rs 3,000, what happens?',
        question_hi: 'खरीदार द्वारा भेजे QR को स्कैन कर UPI PIN डालने पर क्या होगा?',
        options_en: ['You receive Rs 3,000', 'Rs 3,000 is debited from YOUR account', 'Your UPI gets verified', 'Nothing happens'],
        options_hi: ['आपको ₹3,000 मिलेंगे', 'आपके खाते से ₹3,000 कट जाएंगे', 'आपका UPI सत्यापित होगा', 'कुछ नहीं होगा'],
        correct_index: 1,
      },
      {
        id: 'q2',
        question_en: "What is India's national helpline number to report financial cyber fraud?",
        question_hi: 'वित्तीय साइबर धोखाधड़ी की रिपोर्ट के लिए भारत का हेल्पलाइन नंबर क्या है?',
        options_en: ['1930', '1000', '1400', '1818'],
        options_hi: ['1930', '1000', '1400', '1818'],
        correct_index: 0,
      },
    ],
  },
  {
    id: 3,
    slug: 'job-and-internship-scams',
    title_en: 'Job, Internship & Telegram Task Scams',
    title_hi: 'नौकरी, इंटर्नशिप और टेलीग्राम टास्क स्कैम',
    description_en: "Protect students and job seekers from fake offer letters, laptop deposits, and 'like & earn' traps.",
    description_hi: 'छात्रों को नकली ऑफर लेटर, लैपटॉप डिपॉजिट और टास्क स्कैम जाल से बचाएं।',
    category: 'job_scam',
    difficulty: 'Intermediate',
    duration_mins: 9,
    xp_reward: 60,
    content: {
      key_points: [
        {
          title_en: '1. Pay-to-Work Trap',
          title_hi: '1. अग्रिम पैसे मांगने का जाल',
          body_en: 'Scammers demand registration, ID card, or laptop security deposits before onboarding.',
          body_hi: 'ठग रजिस्ट्रेशन, ID कार्ड या लैपटॉप सुरक्षा शुल्क के नाम पर पैसे मांगते हैं।',
        },
      ],
      checklist: [
        { en: 'Verify recruiters on official company career portals', hi: 'कंपनी के आधिकारिक करियर पोर्टल पर भर्ती की पुष्टि करें' },
      ],
    },
    dos: [
      { en: 'Verify HR email domains and official company career pages.', hi: 'HR ईमेल डोमेन और कंपनी की आधिकारिक वेबसाइट जांचें।' },
      { en: 'Report fake job Telegram handles on cybercrime.gov.in.', hi: 'नकली नौकरी वाले टेलीग्राम हैंडल की cybercrime.gov.in पर रिपोर्ट करें।' },
    ],
    donts: [
      { en: 'Do NOT pay registration, ID card, or laptop deposit fees for jobs.', hi: 'नौकरी या इंटर्नशिप के लिए कोई भी डिपॉजिट या फीस न दें।' },
      { en: 'Do NOT deposit money into prepaid Telegram/WhatsApp tasks.', hi: 'प्रीपेड टेलीग्राम/व्हाट्सएप टास्क में पैसे जमा न करें।' },
    ],
    quiz: [
      {
        id: 'q1',
        question_en: 'What is the biggest red flag in an internship offer letter?',
        question_hi: 'इंटर्नशिप ऑफर लेटर में सबसे बड़ा खतरा संकेत क्या है?',
        options_en: ['Resume request', 'Technical interview', 'Demanding a Rs 2,000 laptop security fee via UPI', '2-month duration'],
        options_hi: ['रिज्यूमे मांगना', 'इंटरव्यू लेना', 'UPI से ₹2,000 लैपटॉप शुल्क मांगना', '2 महीने की अवधि'],
        correct_index: 2,
      },
    ],
  },
  {
    id: 4,
    slug: 'social-impersonation-and-parcel-scams',
    title_en: 'Social Impersonation, Parcel & Digital Arrest Scams',
    title_hi: 'सोशल नकल, पार्सल और डिजिटल अरेस्ट स्कैम',
    description_en: "Recognize fake police/customs 'digital arrest' threats, courier fee traps, and friend emergency scams.",
    description_hi: "नकली पुलिस 'डिजिटल अरेस्ट', कूरियर शुल्क जाल और परिचितों के नाम पर आने वाली ठगी पहचानें।",
    category: 'parcel_impersonation',
    difficulty: 'Intermediate',
    duration_mins: 9,
    xp_reward: 60,
    content: {
      key_points: [
        {
          title_en: "1. 'Digital Arrest' Is 100% Fake",
          title_hi: "1. 'डिजिटल अरेस्ट' 100% फर्जी है",
          body_en: 'Police, CBI, or Customs never detain citizens on video calls or ask for bail transfers.',
          body_hi: 'पुलिस, CBI या कस्टम्स कभी वीडियो कॉल पर डिजिटल अरेस्ट नहीं करते और न ही पैसे मांगते हैं।',
        },
      ],
      checklist: [
        { en: 'Call your friend on their saved number before sending emergency money', hi: 'आपातकालीन पैसे भेजने से पहले दोस्त के पुराने नंबर पर कॉल करें' },
      ],
    },
    dos: [
      { en: 'Hang up immediately on video-call arrest threats and inform family.', hi: 'वीडियो कॉल पर गिरफ्तारी की धमकी मिले तो तुरंत कॉल काटें और परिवार को बताएं।' },
      { en: 'Verify courier tracking only on official websites (.gov.in for India Post).', hi: 'पार्सल केवल आधिकारिक वेबसाइट पर ही ट्रैक करें।' },
    ],
    donts: [
      { en: 'Do NOT stay on Skype/WhatsApp video calls under fear or pay clearance bonds.', hi: 'डरकर Skype/WhatsApp वीडियो कॉल पर न बने रहें और कोई पैसा न भेजें।' },
      { en: 'Do NOT enter debit/credit card CVV for small Rs 10-25 courier fees.', hi: '₹10-25 के कूरियर शुल्क के लिए कार्ड CVV या OTP दर्ज न करें।' },
    ],
    quiz: [
      {
        id: 'q1',
        question_en: 'Someone in a police uniform on Skype demands Rs 50,000 for a seized parcel. What is true?',
        question_hi: 'Skype पर पुलिस वर्दी में कोई व्यक्ति जब्त पार्सल के लिए ₹50,000 मांगता है। सच क्या है?',
        options_en: ['It is a legal digital arrest', 'Law enforcement never conducts digital arrests on video calls', 'Stay on the call 24 hours', 'Transfer half the money'],
        options_hi: ['यह कानूनी है', 'कानूनी एजेंसियां कभी वीडियो कॉल पर डिजिटल अरेस्ट नहीं करतीं', '24 घंटे कॉल पर रहें', 'आधे पैसे भेजें'],
        correct_index: 1,
      },
    ],
  },
]

const LOCAL_COMMUNITY_STATS = {
  total_community_learners: 64,
  total_scans_analyzed: 148,
  modules_completed_total: 112,
  average_readiness_score: 78,
  risk_distribution: [
    { name: 'Low Risk', name_hi: 'कम जोखिम', count: 42, color: '#10b981' },
    { name: 'Medium Risk', name_hi: 'मध्यम जोखिम', count: 31, color: '#f59e0b' },
    { name: 'High Risk', name_hi: 'उच्च जोखिम', count: 41, color: '#f97316' },
    { name: 'Very High', name_hi: 'अत्यधिक जोखिम', count: 34, color: '#ef4444' },
  ],
  category_breakdown: [
    { category: 'phishing', label: 'Phishing & KYC', label_hi: 'फिशिंग और KYC', incidents_analyzed: 58, awareness_accuracy: 76 },
    { category: 'upi_otp', label: 'UPI & OTP Fraud', label_hi: 'UPI और OTP ठगी', incidents_analyzed: 49, awareness_accuracy: 72 },
    { category: 'job_scam', label: 'Job & Task Scams', label_hi: 'नौकरी और टास्क स्कैम', incidents_analyzed: 34, awareness_accuracy: 81 },
    { category: 'parcel_impersonation', label: 'Parcel & Digital Arrest', label_hi: 'पार्सल और डिजिटल अरेस्ट', incidents_analyzed: 29, awareness_accuracy: 68 },
    { category: 'social_lottery', label: 'Social & Lottery', label_hi: 'सोशल और लॉटरी', incidents_analyzed: 22, awareness_accuracy: 84 },
  ],
  reporting_channels: [
    {
      name: 'National Cyber Crime Helpline',
      name_hi: 'राष्ट्रीय साइबर अपराध हेल्पलाइन',
      contact: '1930',
      detail_en: 'Call 24x7 immediately within the Golden Hour of financial fraud to freeze stolen funds.',
      detail_hi: 'वित्तीय धोखाधड़ी के तुरंत बाद पैसे फ्रीज कराने के लिए 24x7 इस नंबर पर कॉल करें।',
    },
    {
      name: 'National Cyber Crime Reporting Portal',
      name_hi: 'राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल',
      contact: 'cybercrime.gov.in',
      detail_en: 'File official complaints with screenshots, transaction IDs, and suspect handles.',
      detail_hi: 'स्क्रीनशॉट, ट्रांज़ैक्शन ID और संदिग्ध जानकारी के साथ आधिकारिक शिकायत दर्ज करें।',
    },
    {
      name: 'Sanchar Saathi — Chakshu Portal',
      name_hi: 'संचार साथी — चक्षु पोर्टल',
      contact: 'sancharsaathi.gov.in',
      detail_en: 'Report suspected fraud SMS, WhatsApp messages, and scam calls proactively.',
      detail_hi: 'संदिग्ध फ्रॉड SMS, WhatsApp संदेश और स्कैम कॉल की तुरंत रिपोर्ट करें।',
    },
  ],
  emergency_dos: [
    { en: 'Call 1930 immediately within the first 15-60 minutes (Golden Hour) to freeze stolen funds.', hi: 'धोखाधड़ी के पहले 15-60 मिनट में पैसे फ्रीज कराने के लिए तुरंत 1930 पर कॉल करें।' },
    { en: 'Freeze your debit/credit cards and disable UPI temporarily via your official bank app.', hi: 'आधिकारिक बैंक ऐप से तुरंत अपना कार्ड और UPI अस्थायी रूप से ब्लॉक करें।' },
    { en: 'Save screenshots of chats, phone numbers, URLs, and UTR/Transaction IDs.', hi: 'चैट के स्क्रीनशॉट, नंबर, लिंक और UTR/ट्रांज़ैक्शन ID सुरक्षित रखें।' },
  ],
  emergency_donts: [
    { en: 'Do NOT search Google for bank customer care numbers — scammers plant fake ads.', hi: 'Google पर बैंक कस्टमर केयर नंबर न खोजें — स्कैमर नकली विज्ञापन डालते हैं।' },
    { en: 'Do NOT pay recovery fees or install AnyDesk to get stolen money back.', hi: 'चोरी हुए पैसे वापस दिलाने के नाम पर कोई फीस न दें और न AnyDesk इंस्टॉल करें।' },
    { en: 'Do NOT delete scam messages, call logs, or receipts before reporting.', hi: 'रिपोर्ट करने से पहले स्कैम मैसेज, कॉल लॉग या रसीदें डिलीट न करें।' },
  ],
}

const LOCAL_PROGRESS_KEY = 'cyber_shield_local_progress_v1'

function defaultLocalState() {
  return {
    learnerName: '',
    xp: 0,
    scansCompleted: 0,
    solvedScenarioIds: [],
    completedModules: {},
    badges: [],
  }
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_PROGRESS_KEY)
    if (!raw) return defaultLocalState()
    const parsed = JSON.parse(raw)
    return {
      learnerName: typeof parsed.learnerName === 'string' ? parsed.learnerName : '',
      xp: Number(parsed.xp) || 0,
      scansCompleted: Number(parsed.scansCompleted) || 0,
      solvedScenarioIds: Array.isArray(parsed.solvedScenarioIds) ? parsed.solvedScenarioIds : [],
      completedModules: parsed.completedModules && typeof parsed.completedModules === 'object' ? parsed.completedModules : {},
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    }
  } catch {
    return defaultLocalState()
  }
}

function saveLocalState(state) {
  try {
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

function evaluateLocalBadges(state) {
  const existingIds = new Set(state.badges.map((b) => b.badge_id))
  const completedModIds = Object.keys(state.completedModules).map(Number)
  const rules = [
    {
      ok: state.scansCompleted >= 1,
      badge_id: 'first_scan',
      title_en: 'First Threat Scan',
      title_hi: 'पहला खतरा स्कैन',
      description_en: 'Completed your first scam message or URL scan.',
      description_hi: 'अपना पहला स्कैम संदेश या URL स्कैन पूरा किया।',
    },
    {
      ok: completedModIds.includes(1),
      badge_id: 'phishing_detective',
      title_en: 'Phishing Detective',
      title_hi: 'फिशिंग जासूस',
      description_en: 'Completed the Phishing & Fake KYC module.',
      description_hi: 'फिशिंग और नकली KYC मॉड्यूल पूरा किया।',
    },
    {
      ok: completedModIds.includes(2),
      badge_id: 'upi_guardian',
      title_en: 'UPI Guardian',
      title_hi: 'UPI रक्षक',
      description_en: 'Mastered UPI, QR & OTP fraud prevention.',
      description_hi: 'UPI, QR और OTP धोखाधड़ी से बचाव में दक्षता हासिल की।',
    },
    {
      ok: state.solvedScenarioIds.length >= 5,
      badge_id: 'scam_spotter',
      title_en: 'Scam Spotter',
      title_hi: 'स्कैम पहचानकर्ता',
      description_en: 'Correctly solved 5 interactive scam simulations.',
      description_hi: '5 इंटरैक्टिव स्कैम सिमुलेशन सही ढंग से हल किए।',
    },
    {
      ok: completedModIds.length >= LOCAL_MODULES.length && state.xp >= 200,
      badge_id: 'cyber_guardian',
      title_en: 'Cyber Guardian',
      title_hi: 'साइबर रक्षक',
      description_en: 'Completed all 4 Cyber Shield awareness modules.',
      description_hi: 'सभी 4 साइबर शील्ड जागरूकता मॉड्यूल पूरे किए।',
    },
  ]

  const newlyUnlocked = []
  for (const r of rules) {
    if (r.ok && !existingIds.has(r.badge_id)) {
      const badge = {
        badge_id: r.badge_id,
        title_en: r.title_en,
        title_hi: r.title_hi,
        description_en: r.description_en,
        description_hi: r.description_hi,
      }
      state.badges.push(badge)
      existingIds.add(r.badge_id)
      newlyUnlocked.push({ badge_id: r.badge_id, title_en: r.title_en, title_hi: r.title_hi })
    }
  }
  return newlyUnlocked
}

export function setLocalLearnerName(name) {
  const state = loadLocalState()
  state.learnerName = name.trim()
  saveLocalState(state)
  return getFallbackUserProgress()
}

export function clearLocalLearnerName() {
  const state = loadLocalState()
  state.learnerName = ''
  saveLocalState(state)
}

export function getFallbackUserProgress() {
  const state = loadLocalState()
  const modulesDone = Object.keys(state.completedModules).length
  const scenariosDone = state.solvedScenarioIds.length
  const score = Math.min(
    100,
    15 + scenariosDone * 5 + modulesDone * 10 + Math.min(20, state.scansCompleted * 4)
  )
  const level = Math.max(1, Math.floor(state.xp / 100) + 1)
  return {
    user: {
      id: 1,
      name: state.learnerName || 'Community Learner',
      role: state.learnerName ? 'learner' : 'guest',
      xp: state.xp,
      level,
    },
    cyber_safety_score: score,
    scans_completed: state.scansCompleted,
    scenarios_mastered: scenariosDone,
    total_scenarios: LOCAL_SCENARIOS.length,
    modules_completed: modulesDone,
    total_modules: LOCAL_MODULES.length,
    badges: state.badges,
    offline_mode: true,
  }
}

export function fallbackAnalyzeMessage(text, channel = 'sms') {
  const cleaned = text.trim()
  let score = 0
  const indicators = []

  const checks = [
    {
      re: /\b(?:urgent|immediately|today|within \d+ hours?|tonight|suspended|blocked|freeze|deactivated|disconnected|arrest|seized|turant|aaj hi|band ho jayega|kat jayegi)\b|(?:तुरंत|आज ही|बंद हो जाएगा|कट जाएगी|गिरफ्तारी)/i,
      pts: 24,
      en: 'Creates fear or urgency threatening account suspension, disconnection, or legal action.',
      hi: 'खाता बंद होने, कनेक्शन कटने या कानूनी कार्रवाई की धमकी देकर जल्दबाजी का दबाव बनाया जा रहा है।',
    },
    {
      re: /\b(?:kyc|pan card|aadhaar|netbanking|electricity|bijli bill|customs|trai|cbi|fedex|digital arrest)\b|(?:केवाईसी|आधार|पैन कार्ड|बिजली बिल|कस्टम्स|डिजिटल अरेस्ट)/i,
      pts: 22,
      en: 'Unverified KYC, utility bill, or authority impersonation claim.',
      hi: 'अनाधिकारिक KYC, बिजली बिल या सरकारी/कूरियर एजेंसी के नाम पर फर्जी दावा।',
    },
    {
      re: /(?:scan|accept|approve|enter|daalein|dalo).{0,45}(?:qr|upi pin|mpin|collect request).{0,45}(?:receive|get|refund|cashback|paise|aa jayenge)|(?:qr\s*code|qr|upi pin|mpin).{0,45}(?:scan|daalein|dalo|enter).{0,45}(?:receive|refund|cashback|paise|aa jayenge)|(?:aa jayenge|paise|receive|refund).{0,60}(?:scan\s*qr|qr\s*code|upi pin|mpin)|(?:क्यूआर|पिन डालें)/i,
      pts: 65,
      en: 'UPI deception: asks for QR scan or UPI PIN under the pretext of receiving money.',
      hi: 'UPI धोखाधड़ी: पैसे मिलने या रिफंड के बहाने QR स्कैन या UPI PIN डालने को कहा जा रहा है।',
    },
    {
      re: /\b(?:share|send|enter|update|batayein|bhejein)\b.{0,30}\b(?:otp|cvv|pin|mpin|password|card number|bank detail)\b|(?:ओटीपी|सीवीवी|पिन|पासवर्ड).{0,20}(?:बताएं|भेजें|डालें)/i,
      pts: 28,
      skipIfProtective: true,
      en: 'Requests sensitive credentials (OTP, CVV, PIN, or password).',
      hi: 'संवेदनशील जानकारी (OTP, CVV, PIN या पासवर्ड) मांगी जा रही है।',
    },
    {
      re: /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen shar)\b|\b[\w.-]+\.(?:apk|exe|zip|msi|bat|scr)\b|\b(?:apk|exe|zip)\s+(?:file|download|installer)\b/i,
      pts: 34,
      en: 'Asks to install remote-access apps or harmful files (.apk, .exe, .zip).',
      hi: 'रिमोट-एक्सेस ऐप या संदिग्ध फ़ाइल (.apk/.exe/.zip) डाउनलोड करने को कहा जा रहा है।',
    },
    {
      re: /\b(?:work from home|part[- ]?time job|liking youtube|telegram task|registration (?:fee|deposit)|security deposit|joining fee|laptop dispatch fee|ghar baithe|kamayein)\b|(?:घर बैठे|रुपये कमाएं|टेलीग्राम|टास्क पूरे)/i,
      pts: 26,
      en: 'Job/internship lure or upfront registration/deposit fee demand.',
      hi: 'अवास्तविक नौकरी का लालच या रजिस्ट्रेशन/लैपटॉप फीस की मांग।',
    },
    {
      re: /\b(?:congratulations|badhai ho|lucky draw|won rs|winner|free iphone|giveaway|processing fee)\b|(?:बधाई हो|लॉटरी|इनाम|प्रोसेसिंग फीस)/i,
      pts: 25,
      en: 'Fake lottery, prize, or giveaway demanding a processing fee.',
      hi: 'फर्जी लॉटरी या इनाम का झांसा देकर प्रोसेसिंग फीस की मांग।',
    },
    {
      re: /\b(?:online poker|real money|casino|betting|jackpot|sportsbook|teen patti|rummy cash|aviator|poker sites)\b/i,
      pts: 35,
      en: 'Real-money gambling, online poker, casino, or betting promotion detected.',
      hi: 'रियल-मनी गैंबलिंग, ऑनलाइन पोकर, कसीनो या सट्टेबाजी का प्रचार मिला है।',
    },
    {
      re: /\b(?:welcome bonus|instant cash|deposit bonus|million guaranteed|\d{2,3}%\s*up to\s*[\$₹]|standard terms and conditions apply)\b/i,
      pts: 34,
      en: "Aggressive bonus/cash ad ('300% bonus', 'instant cash', 'guaranteed') with fine-print T&C trap.",
      hi: "'300% बोनस', 'इंस्टेंट कैश' या 'गारंटीड' जैसे आक्रामक विज्ञापन और छिपी हुई शर्तें।",
    },
  ]

  const isProtective = /(?:do not share|never share|don't share|mat batayein|साझा न करें|मत बताएं).{0,40}(?:otp|pin|code)/i.test(cleaned)
  for (const item of checks) {
    if (item.skipIfProtective && isProtective) continue
    const match = cleaned.match(item.re)
    if (match) {
      score += item.pts
      indicators.push({ code: 'local_rule', en: item.en, hi: item.hi, severity: 'high', matched_text: match[0] })
    }
  }

  const urlMatches = cleaned.match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || []
  for (const foundUrl of urlMatches.slice(0, 2)) {
    const urlRes = evaluateUrlSignals(foundUrl)
    if (urlRes.score > 0) {
      score += Math.min(35, Math.round(urlRes.score * 0.6))
      indicators.push(...urlRes.indicators.slice(0, 2))
    }
  }

  score = Math.min(100, score)
  if (indicators.length === 0) {
    indicators.push({
      code: 'no_red_flags',
      en: 'No major scam patterns detected locally.',
      hi: 'कोई बड़ा स्कैम संकेत नहीं मिला।',
      severity: 'safe',
    })
  }

  const state = loadLocalState()
  state.scansCompleted += 1
  state.xp += 10
  evaluateLocalBadges(state)
  saveLocalState(state)

  const level = score >= 80 ? 'very_high' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low'
  return {
    scan_type: 'message',
    channel,
    risk_score: score,
    risk_level: level,
    risk_label_en: level === 'low' ? 'Low Risk' : level === 'medium' ? 'Medium Risk' : level === 'high' ? 'High Risk' : 'Very High Risk',
    risk_label_hi: level === 'low' ? 'कम जोखिम' : level === 'medium' ? 'मध्यम जोखिम' : level === 'high' ? 'उच्च जोखिम' : 'अत्यधिक जोखिम',
    summary_en: score >= 60 ? 'High scam likelihood detected. Follow the Do/Don’t steps below.' : 'Low immediate risk, though always verify unexpected requests.',
    summary_hi: score >= 60 ? 'धोखाधड़ी की उच्च संभावना है। नीचे दिए गए क्या करें / क्या न करें का पालन करें।' : 'तत्काल बड़ा जोखिम नहीं दिखा, फिर भी हमेशा पुष्टि करें।',
    ml_analysis: { ml_score: score, top_terms: [] },
    rule_score: score,
    indicators,
    recommendations: LOCAL_COMMUNITY_STATS.emergency_dos.slice(0, 2),
    dos: score >= 30 ? LOCAL_COMMUNITY_STATS.emergency_dos.slice(0, 2) : LOCAL_MODULES[0].dos,
    donts: score >= 30 ? LOCAL_COMMUNITY_STATS.emergency_donts.slice(0, 2) : LOCAL_MODULES[0].donts,
    offline_mode: true,
  }
}

function evaluateUrlSignals(url) {
  const lower = url.toLowerCase().trim()
  let score = 0
  const indicators = []

  if (lower.startsWith('http://')) {
    score += 20
    indicators.push({ code: 'http', en: 'Uses unencrypted HTTP instead of HTTPS.', hi: 'HTTPS के बजाय असुरक्षित HTTP का उपयोग।', severity: 'medium' })
  }
  if (/\.(xyz|top|click|tk|buzz|support|cfd|icu)(\/|$|\?)/i.test(lower)) {
    score += 35
    indicators.push({ code: 'tld', en: 'Uses high-abuse domain extension (.xyz/.top/.click).', hi: 'संदिग्ध डोमेन एक्सटेंशन (.xyz/.top/.click) मिला।', severity: 'high' })
  }
  if (/(bit\.ly|tinyurl\.com|rb\.gy|cutt\.ly|t\.co|rebrand\.ly|tiny\.cc)/i.test(lower)) {
    score += 30
    indicators.push({ code: 'shortener', en: 'Shortened URL hides true destination.', hi: 'शॉर्ट लिंक असली वेबसाइट छिपाता है।', severity: 'medium' })
  }
  if (/(\d{1,3}\.){3}\d{1,3}/.test(lower)) {
    score += 40
    indicators.push({ code: 'ip', en: 'Uses raw IP address instead of domain name.', hi: 'डोमेन के बजाय सीधे IP एड्रेस का उपयोग।', severity: 'high' })
  }
  if (/xn--/.test(lower)) {
    score += 35
    indicators.push({ code: 'punycode', en: 'Uses Punycode lookalike domain characters.', hi: 'नकली Punycode डोमेन अक्षर मिले।', severity: 'high' })
  }
  if (/(amaz0n|paypa1|sb1|hdfcbankk|ic1ci|fl1pkart|g00gle)/i.test(lower)) {
    score += 45
    indicators.push({ code: 'typosquat', en: 'Typosquatting lookalike brand spelling detected (e.g. 0/1 substitution).', hi: 'नकली वर्तनी (Typosquatting) द्वारा ब्रांड की नकल पकड़ी गई।', severity: 'high' })
  }
  if (/\/[^/?#\s]+\.(?:apk|exe|zip|msi|bat|scr)(?:$|[?#])/i.test(lower)) {
    score += 38
    indicators.push({ code: 'dangerous_download', en: 'Points to potentially harmful file download (.apk/.exe/.zip).', hi: 'संदिग्ध फ़ाइल डाउनलोड (.apk/.exe/.zip) लिंक मिला।', severity: 'high' })
  }
  if (
    /(kyc|verify|update|login|claim|reward|sbi|hdfc|icici|paytm|indiapost|uidai|tcs-hiring)/i.test(lower) &&
    !/(onlinesbi\.sbi|sbi\.co\.in|uidai\.gov\.in|indiapost\.gov\.in|hdfcbank\.com|icicibank\.com|tcs\.com)/i.test(lower)
  ) {
    score += 25
    indicators.push({ code: 'keywords', en: 'Contains sensitive bank/brand/phishing keywords on an unverified domain.', hi: 'असत्यापित डोमेन पर संवेदनशील बैंक/KYC शब्द मिले।', severity: 'high' })
  }

  return { score: Math.min(100, score), indicators }
}

export function fallbackAnalyzeUrl(url) {
  const lower = url.toLowerCase().trim()
  const { score, indicators } = evaluateUrlSignals(url)

  if (indicators.length === 0) {
    indicators.push({ code: 'official', en: 'No suspicious URL patterns detected.', hi: 'कोई संदिग्ध URL पैटर्न नहीं मिला।', severity: 'safe' })
  }

  const state = loadLocalState()
  state.scansCompleted += 1
  state.xp += 10
  evaluateLocalBadges(state)
  saveLocalState(state)

  const level = score >= 80 ? 'very_high' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low'
  return {
    scan_type: 'url',
    analyzed_host: lower.replace(/^https?:\/\//, '').split('/')[0] || 'unknown',
    scheme: lower.startsWith('https://') ? 'https' : 'http',
    tld: lower.split('/')[2]?.split('.').pop() || 'com',
    is_official_domain: score === 0,
    risk_score: score,
    risk_level: level,
    risk_label_en: level === 'low' ? 'Low Risk' : level === 'medium' ? 'Medium Risk' : level === 'high' ? 'High Risk' : 'Very High Risk',
    risk_label_hi: level === 'low' ? 'कम जोखिम' : level === 'medium' ? 'मध्यम जोखिम' : level === 'high' ? 'उच्च जोखिम' : 'अत्यधिक जोखिम',
    summary_en: score >= 60 ? 'Suspicious link detected. Do not open or enter details.' : 'No suspicious URL signatures found.',
    summary_hi: score >= 60 ? 'संदिग्ध लिंक मिला। इसे न खोलें और न ही जानकारी भरें।' : 'कोई संदिग्ध URL संकेत नहीं मिला।',
    indicators,
    recommendations: LOCAL_MODULES[0].dos,
    dos: LOCAL_MODULES[0].dos,
    donts: LOCAL_MODULES[0].donts,
    offline_mode: true,
  }
}

export function getFallbackScenarios(category = 'all', difficulty = 'all') {
  const filtered = LOCAL_SCENARIOS.filter((s) => {
    if (category !== 'all' && s.category !== category) return false
    if (difficulty !== 'all' && s.difficulty !== difficulty) return false
    return true
  })
  return { scenarios: filtered, total: filtered.length, offline_mode: true }
}

export function fallbackSubmitSimulation(payload) {
  const sc = LOCAL_SCENARIOS.find((s) => s.id === payload.scenario_id) || LOCAL_SCENARIOS[0]
  const isCorrect = payload.selected_answer === sc.correct_answer
  const expected = new Set(sc.red_flags.map((f) => f.id))
  const matched = (payload.flagged_clues || []).filter((id) => expected.has(id)).length
  const modMatch = LOCAL_MODULES.find((m) => m.category === sc.category) || LOCAL_MODULES[0]

  const state = loadLocalState()
  const alreadySolved = state.solvedScenarioIds.includes(sc.id)
  const xpEarned = isCorrect ? (alreadySolved ? 5 : sc.xp_reward) : 5
  state.xp += xpEarned
  if (isCorrect && !alreadySolved) {
    state.solvedScenarioIds.push(sc.id)
  }
  const newlyUnlocked = evaluateLocalBadges(state)
  saveLocalState(state)

  return {
    scenario_id: sc.id,
    is_correct: isCorrect,
    correct_answer: sc.correct_answer,
    score: (isCorrect ? 70 : 15) + Math.round((30 * matched) / Math.max(1, sc.red_flags.length)),
    matched_clues: matched,
    total_clues: sc.red_flags.length,
    red_flags: sc.red_flags,
    explanation_en: sc.explanation_en,
    explanation_hi: sc.explanation_hi,
    safety_tip_en: sc.safety_tip_en,
    safety_tip_hi: sc.safety_tip_hi,
    dos: sc.correct_answer === 'safe' ? LOCAL_MODULES[0].dos : modMatch.dos,
    donts: sc.correct_answer === 'safe' ? LOCAL_MODULES[0].donts : modMatch.donts,
    xp_earned: xpEarned,
    newly_unlocked_badges: newlyUnlocked,
    offline_mode: true,
  }
}

export function getFallbackModules() {
  const state = loadLocalState()
  const modules = LOCAL_MODULES.map((m) => {
    const bestScore = state.completedModules[m.id]
    return {
      ...m,
      completed: bestScore !== undefined,
      best_quiz_score: bestScore || 0,
    }
  })
  return {
    modules,
    completed_count: Object.keys(state.completedModules).length,
    total_modules: LOCAL_MODULES.length,
    offline_mode: true,
  }
}

export function fallbackCompleteModule(moduleId, answers) {
  const mod = LOCAL_MODULES.find((m) => m.id === moduleId) || LOCAL_MODULES[0]
  const correctCount = mod.quiz.reduce((acc, q, idx) => acc + (answers[idx] === q.correct_index ? 1 : 0), 0)
  const score = Math.round((correctCount / mod.quiz.length) * 100)
  const passed = score >= 60

  const state = loadLocalState()
  const prevBest = state.completedModules[mod.id]
  const xpEarned = passed ? (prevBest !== undefined ? 10 : mod.xp_reward) : 5
  state.xp += xpEarned
  if (passed) {
    state.completedModules[mod.id] = Math.max(prevBest || 0, score)
  }
  const newlyUnlocked = evaluateLocalBadges(state)
  saveLocalState(state)

  return {
    module_id: mod.id,
    correct_count: correctCount,
    total_questions: mod.quiz.length,
    quiz_score: score,
    passed,
    xp_earned: xpEarned,
    correct_indices: mod.quiz.map((q) => q.correct_index),
    newly_unlocked_badges: newlyUnlocked,
    offline_mode: true,
  }
}

export function getFallbackCommunityStats() {
  const state = loadLocalState()
  return {
    ...LOCAL_COMMUNITY_STATS,
    total_community_learners: LOCAL_COMMUNITY_STATS.total_community_learners + (state.learnerName ? 1 : 0),
    total_scans_analyzed: LOCAL_COMMUNITY_STATS.total_scans_analyzed + state.scansCompleted,
    modules_completed_total: LOCAL_COMMUNITY_STATS.modules_completed_total + Object.keys(state.completedModules).length,
    offline_mode: true,
  }
}
