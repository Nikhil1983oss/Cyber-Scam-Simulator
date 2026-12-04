"""Seed initial bilingual scam scenarios, LMS modules, and guest learner profile."""

from __future__ import annotations

import json
import sqlite3

from app.database.connection import get_connection
from app.services.auth_service import hash_password

SCENARIOS_DATA = [
    {
        "slug": "fake-bank-kyc-sms",
        "title_en": "Urgent Bank KYC Suspension SMS",
        "title_hi": "तत्काल बैंक KYC निलंबन SMS",
        "category": "phishing",
        "difficulty": "beginner",
        "channel": "SMS",
        "sender": "+91-98110-44219 (Personal Mobile)",
        "message_en": "ALERT: Your SBI bank account will be blocked today at 6 PM! Update your PAN & KYC immediately at http://sbi-kyc-update.xyz/verify to avoid freeze.",
        "message_hi": "चेतावनी: आपका SBI बैंक खाता आज शाम 6 बजे बंद कर दिया जाएगा! खाता चालू रखने के लिए तुरंत http://sbi-kyc-update.xyz/verify पर PAN और KYC अपडेट करें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "urgency", "en": "Creates panic with 'blocked today at 6 PM'", "hi": "'आज शाम 6 बजे बंद' जैसा डर और जल्दबाजी का दबाव"},
            {"id": "fake_domain", "en": "Non-official .xyz domain impersonating SBI", "hi": "SBI की नकल करने वाला नकली .xyz डोमेन"},
            {"id": "personal_number", "en": "Sent from a 10-digit mobile number instead of official bank header", "hi": "आधिकारिक बैंक हेडर के बजाय सामान्य मोबाइल नंबर से भेजा गया"},
        ],
        "explanation_en": "Banks never threaten instant account closure via personal mobile numbers or ask you to submit KYC on third-party .xyz links.",
        "explanation_hi": "बैंक कभी भी व्यक्तिगत मोबाइल नंबर से खाता बंद करने की धमकी नहीं देते और न ही .xyz जैसे बाहरी लिंक पर KYC मांगते हैं।",
        "safety_tip_en": "Always open your official YONO/bank app or visit a branch directly to check KYC status.",
        "safety_tip_hi": "KYC की स्थिति जांचने के लिए हमेशा आधिकारिक बैंक ऐप खोलें या शाखा में जाएं।",
        "xp_reward": 25,
    },
    {
        "slug": "olx-upi-qr-refund",
        "title_en": "OLX Buyer QR Code Payment Trap",
        "title_hi": "OLX खरीदार QR कोड भुगतान जाल",
        "category": "upi_otp",
        "difficulty": "beginner",
        "channel": "WhatsApp",
        "sender": "Rohan Buyer (+91-87654-33102)",
        "message_en": "Hi! I want to buy your study table for Rs 4,500. I am sending a PhonePe QR code — scan it and enter your UPI PIN so the Rs 4,500 gets credited to your bank.",
        "message_hi": "नमस्ते! मैं आपकी स्टडी टेबल ₹4,500 में खरीदना चाहता हूँ। मैं एक PhonePe QR कोड भेज रहा हूँ — इसे स्कैन करें और अपना UPI PIN डालें ताकि पैसे आपके खाते में आ जाएं।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "pin_to_receive", "en": "Asks you to enter UPI PIN to RECEIVE money", "hi": "पैसे प्राप्त करने के लिए UPI PIN डालने को कहा जा रहा है"},
            {"id": "qr_scan", "en": "Scanning a QR code sends money OUT, never brings money IN", "hi": "QR कोड स्कैन करने से पैसे कटते हैं, खाते में आते नहीं हैं"},
        ],
        "explanation_en": "In UPI, scanning a QR code and entering your UPI PIN ALWAYS authorizes an outgoing payment. Receiving money never requires a PIN.",
        "explanation_hi": "UPI में QR कोड स्कैन करना और PIN डालना हमेशा पैसे भेजने के लिए होता है। पैसे प्राप्त करने के लिए कभी PIN नहीं लगता।",
        "safety_tip_en": "Never scan a QR code or enter your UPI PIN when someone claims they are paying you.",
        "safety_tip_hi": "जब कोई आपको पैसे भेजने का दावा करे, तो कभी भी QR कोड स्कैन न करें और न ही UPI PIN डालें।",
        "xp_reward": 30,
    },
    {
        "slug": "legitimate-bank-otp-alert",
        "title_en": "Standard Login OTP Security Alert",
        "title_hi": "सामान्य लॉगिन OTP सुरक्षा अलर्ट",
        "category": "upi_otp",
        "difficulty": "intermediate",
        "channel": "SMS",
        "sender": "AD-SBIBNK",
        "message_en": "Your OTP for login to SBI NetBanking is 482910. Valid for 5 mins. Do NOT share this OTP with anyone including bank staff. If not you, call 1800112211.",
        "message_hi": "SBI नेटबैंकिंग लॉगिन के लिए आपका OTP 482910 है। यह 5 मिनट के लिए मान्य है। इसे बैंक कर्मचारी सहित किसी के साथ साझा न करें। यदि यह आपने नहीं किया, तो 1800112211 पर कॉल करें।",
        "correct_answer": "safe",
        "red_flags": [
            {"id": "no_link", "en": "Contains no suspicious external link", "hi": "कोई संदिग्ध बाहरी लिंक नहीं है"},
            {"id": "warning_included", "en": "Explicitly warns never to share the OTP", "hi": "स्पष्ट रूप से चेतावनी दी गई है कि OTP साझा न करें"},
            {"id": "official_header", "en": "Official alphanumeric sender ID and toll-free helpline", "hi": "आधिकारिक सेंडर ID और टोल-फ्री हेल्पलाइन"},
        ],
        "explanation_en": "This is a genuine transactional security alert. It contains no phishing link, does not ask you to reply with credentials, and explicitly warns against sharing the OTP.",
        "explanation_hi": "यह एक वास्तविक सुरक्षा अलर्ट है। इसमें कोई फिशिंग लिंक नहीं है और यह स्पष्ट रूप से OTP साझा न करने की सलाह देता है।",
        "safety_tip_en": "Even for legitimate alerts, if YOU did not initiate the login, immediately change your password and alert your bank.",
        "safety_tip_hi": "यदि आपने यह लॉगिन शुरू नहीं किया है, तो तुरंत अपना पासवर्ड बदलें और बैंक को सूचित करें।",
        "xp_reward": 30,
    },
    {
        "slug": "telegram-youtube-task-job",
        "title_en": "Work-From-Home YouTube Like Job Offer",
        "title_hi": "घर बैठे YouTube लाइक करने वाली नौकरी",
        "category": "job_scam",
        "difficulty": "beginner",
        "channel": "WhatsApp",
        "sender": "+44-7911-123456 (International)",
        "message_en": "Part-time job! Earn Rs 3,000 - Rs 8,000 daily by liking YouTube videos. No experience needed. Message our HR on Telegram @hr_fast_earn and pay Rs 500 refundable activation fee.",
        "message_hi": "पार्ट-टाइम नौकरी! YouTube वीडियो लाइक करके रोज़ ₹3,000 - ₹8,000 कमाएं। कोई अनुभव नहीं चाहिए। Telegram @hr_fast_earn पर जुड़ें और ₹500 रिफंडेबल फीस भरें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "unrealistic_pay", "en": "Promises Rs 3,000-8,000/day for simple clicks", "hi": "सिर्फ वीडियो लाइक करने के लिए रोज़ ₹3,000-8,000 का अवास्तविक लालच"},
            {"id": "upfront_fee", "en": "Demands Rs 500 activation/registration deposit", "hi": "₹500 एक्टिवेशन/रजिस्ट्रेशन फीस की मांग"},
            {"id": "telegram_move", "en": "Moves conversation to anonymous Telegram handle", "hi": "गुमनाम Telegram हैंडल पर बात करने के लिए कहना"},
        ],
        "explanation_en": "Task scams hook victims with small initial payouts and then trap them into depositing larger sums for 'VIP tasks' before disappearing.",
        "explanation_hi": "टास्क स्कैम में पहले छोटे पैसे देकर भरोसा जीता जाता है और फिर 'VIP टास्क' के नाम पर बड़ी रकम जमा करवाकर ठगी की जाती है।",
        "safety_tip_en": "Real employers pay salaries to you — they never ask you to deposit money to unlock work.",
        "safety_tip_hi": "असली नियोक्ता आपको वेतन देते हैं, काम शुरू करने के लिए कभी पैसे जमा करने को नहीं कहते।",
        "xp_reward": 25,
    },
    {
        "slug": "electricity-disconnection-anydesk",
        "title_en": "Electricity Disconnection & AnyDesk Scam",
        "title_hi": "बिजली कटने और AnyDesk ऐप का स्कैम",
        "category": "phishing",
        "difficulty": "intermediate",
        "channel": "SMS",
        "sender": "+91-70019-28374",
        "message_en": "Dear consumer, your electricity power will be disconnected tonight at 9:30 PM because previous month bill was not updated. Call officer immediately & install AnyDesk for quick verification.",
        "message_hi": "प्रिय उपभोक्ता, पिछले महीने का बिल अपडेट न होने के कारण आज रात 9:30 बजे आपकी बिजली काट दी जाएगी। तुरंत अधिकारी को कॉल करें और सत्यापन के लिए AnyDesk इंस्टॉल करें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "anydesk", "en": "Asks to install AnyDesk screen-sharing app", "hi": "AnyDesk स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को कहा जा रहा है"},
            {"id": "night_threat", "en": "Same-night disconnection threat creates panic", "hi": "उसी रात बिजली कटने की धमकी देकर घबराहट पैदा करना"},
        ],
        "explanation_en": "Once you install AnyDesk or TeamViewer and share the 9-digit code, scammers see your screen, capture OTPs, and drain your banking apps.",
        "explanation_hi": "AnyDesk या TeamViewer इंस्टॉल करके कोड देने पर स्कैमर आपके फोन की स्क्रीन देख सकते हैं और OTP चुराकर बैंक खाता खाली कर सकते हैं।",
        "safety_tip_en": "Check your electricity bill status exclusively inside official utility portals or UPI bill-pay apps.",
        "safety_tip_hi": "बिजली बिल की जांच हमेशा आधिकारिक बिजली बोर्ड पोर्टल या भरोसेमंद UPI बिल ऐप में ही करें।",
        "xp_reward": 35,
    },
    {
        "slug": "customs-parcel-digital-arrest",
        "title_en": "Fake Customs Parcel & 'Digital Arrest' Call",
        "title_hi": "नकली कस्टम्स पार्सल और 'डिजिटल अरेस्ट' कॉल",
        "category": "parcel_impersonation",
        "difficulty": "advanced",
        "channel": "Call / Video",
        "sender": "Unknown +91-99001-77112",
        "message_en": "Your FedEx parcel to Thailand containing illegal passports was seized by Mumbai Customs. Stay on Skype video call for 'Digital Arrest' verification and transfer Rs 45,000 clearance bond.",
        "message_hi": "थाईलैंड जा रहा आपका FedEx पार्सल मुंबई कस्टम्स ने जब्त किया है जिसमें अवैध पासपोर्ट मिले हैं। 'डिजिटल अरेस्ट' जांच के लिए Skype वीडियो कॉल पर रहें और ₹45,000 ट्रांसफर करें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "digital_arrest", "en": "'Digital Arrest' does not exist in Indian law", "hi": "भारतीय कानून में 'डिजिटल अरेस्ट' नाम की कोई प्रक्रिया नहीं है"},
            {"id": "skype_video", "en": "Police/Customs never interrogate over Skype or demand money transfers", "hi": "पुलिस या कस्टम्स कभी Skype पर जांच नहीं करते और न ही पैसे मांगते हैं"},
        ],
        "explanation_en": "Indian law enforcement agencies NEVER conduct 'digital arrests' over video calls or ask citizens to transfer money to clear their name.",
        "explanation_hi": "भारतीय पुलिस, CBI या कस्टम्स कभी वीडियो कॉल पर 'डिजिटल अरेस्ट' नहीं करते और न ही जांच से बचने के लिए पैसे मांगते हैं।",
        "safety_tip_en": "Hang up immediately, do not pay anything, and report the caller at 1930 or cybercrime.gov.in.",
        "safety_tip_hi": "तुरंत कॉल काटें, कोई भुगतान न करें और 1930 या cybercrime.gov.in पर शिकायत दर्ज करें।",
        "xp_reward": 40,
    },
    {
        "slug": "india-post-redelivery-fee",
        "title_en": "Rs 25 Courier Address Update Fee",
        "title_hi": "₹25 कूरियर पता अपडेट शुल्क मैसेज",
        "category": "parcel_impersonation",
        "difficulty": "intermediate",
        "channel": "SMS",
        "sender": "+91-88991-00214",
        "message_en": "India Post: Your parcel could not be delivered due to incomplete address. Update address and pay Rs 25 redelivery fee within 12 hours at http://indiapost-track.xyz",
        "message_hi": "इंडिया पोस्ट: अधूरे पते के कारण आपका पार्सल डिलीवर नहीं हो सका। 12 घंटे के भीतर http://indiapost-track.xyz पर पता अपडेट करें और ₹25 शुल्क भरें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "fake_indiapost", "en": "Official India Post uses indiapost.gov.in, not .xyz", "hi": "असली इंडिया पोस्ट indiapost.gov.in का उपयोग करता है, .xyz का नहीं"},
            {"id": "small_fee_trap", "en": "Small Rs 25 fee tricks victims into entering card/CVV details", "hi": "₹25 की छोटी रकम के बहाने कार्ड/CVV की जानकारी चुराई जाती है"},
        ],
        "explanation_en": "Smishing campaigns ask for a tiny fee like Rs 10-25 so users lower their guard and type their debit/credit card number, CVV, and OTP onto a phishing page.",
        "explanation_hi": "₹10-25 जैसी छोटी रकम मांगकर लोगों का शक कम किया जाता है, ताकि वे नकली पेज पर अपना कार्ड नंबर, CVV और OTP दर्ज कर दें।",
        "safety_tip_en": "Only track packages on the official courier website (ending in .gov.in for India Post) or shopping app.",
        "safety_tip_hi": "पार्सल हमेशा आधिकारिक वेबसाइट (इंडिया पोस्ट के लिए .gov.in) या शॉपिंग ऐप पर ही ट्रैक करें।",
        "xp_reward": 30,
    },
    {
        "slug": "friend-whatsapp-hospital-emergency",
        "title_en": "Hacked Friend Emergency Money Request",
        "title_hi": "परिचित के नाम से आपातकालीन पैसे की मांग",
        "category": "social_lottery",
        "difficulty": "advanced",
        "channel": "WhatsApp",
        "sender": "Unknown New Number",
        "message_en": "Hey, it's Aman! My phone fell and broke, texting from a friend's number. Need Rs 12,000 urgently for hospital bill. My UPI isn't working — send to this QR/UPI ID fast, will return tonight!",
        "message_hi": "अरे मैं अमन बोल रहा हूँ! मेरा फोन टूट गया है, दोस्त के नंबर से मैसेज कर रहा हूँ। अस्पताल के बिल के लिए तुरंत ₹12,000 चाहिए। इस नए UPI पर भेज दो, रात को वापस कर दूँगा!",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "new_number_excuse", "en": "Claims phone broke to explain unknown number and avoid voice verification", "hi": "नए नंबर से मैसेज करने और कॉल न उठाने के लिए फोन टूटने का बहाना"},
            {"id": "third_party_upi", "en": "Asks to send money urgently to an unfamiliar UPI ID", "hi": "जल्दबाजी में किसी अनजान UPI ID पर पैसे भेजने की मांग"},
        ],
        "explanation_en": "Impersonation scams exploit emotional urgency ('hospital emergency') using stolen profile photos or hacked accounts.",
        "explanation_hi": "इमोशनल स्कैम में 'अस्पताल की इमरजेंसी' जैसी स्थिति बताकर और परिचित की फोटो लगाकर तुरंत पैसे मंगाए जाते हैं।",
        "safety_tip_en": "Always call the person on their original saved number (or speak via voice) before sending emergency money.",
        "safety_tip_hi": "आपातकालीन पैसे भेजने से पहले हमेशा उनके पुराने सेव किए गए नंबर पर कॉल करके आवाज से पुष्टि करें।",
        "xp_reward": 35,
    },
    {
        "slug": "legitimate-college-workshop-notice",
        "title_en": "Official Campus Cyber Workshop Reminder",
        "title_hi": "आधिकारिक कॉलेज साइबर कार्यशाला सूचना",
        "category": "social_lottery",
        "difficulty": "beginner",
        "channel": "Email / Notice",
        "sender": "nss-cell@university.edu.in",
        "message_en": "Reminder: Community Cyber Safety Awareness Camp starts tomorrow at 10:00 AM in Seminar Hall B. Entry is free with student ID. No registration fee or OTP required.",
        "message_hi": "अनुस्मारक: सामुदायिक साइबर सुरक्षा जागरूकता शिविर कल सुबह 10:00 बजे सेमिनार हॉल B में शुरू होगा। छात्र ID के साथ प्रवेश निःशुल्क है। कोई शुल्क या OTP आवश्यक नहीं है।",
        "correct_answer": "safe",
        "red_flags": [
            {"id": "edu_domain", "en": "Sent from official .edu.in institutional address", "hi": "आधिकारिक .edu.in संस्थान के ईमेल से भेजा गया"},
            {"id": "no_money_or_link", "en": "No payment request, no urgency threat, no suspicious external link", "hi": "कोई भुगतान मांग, धमकी या संदिग्ध बाहरी लिंक नहीं है"},
        ],
        "explanation_en": "This notice comes from an institutional address, asks for zero money or credentials, and simply provides schedule details.",
        "explanation_hi": "यह सूचना आधिकारिक शैक्षणिक पते से आई है और इसमें न कोई पैसा मांगा गया है न ही कोई संदिग्ध लिंक है।",
        "safety_tip_en": "Legitimate campus or community events never ask for bank OTPs or UPI transfers in notices.",
        "safety_tip_hi": "असली कॉलेज या सामुदायिक कार्यक्रम कभी भी नोटिस में बैंक OTP या UPI ट्रांसफर नहीं मांगते।",
        "xp_reward": 20,
    },
    {
        "slug": "internship-security-deposit-scam",
        "title_en": "Fake Paid Internship Laptop Deposit",
        "title_hi": "फर्जी पेड इंटर्नशिप लैपटॉप सिक्योरिटी डिपॉजिट",
        "category": "job_scam",
        "difficulty": "intermediate",
        "channel": "Email",
        "sender": "hr-careers@tcs-hiring-portal.xyz",
        "message_en": "Congratulations! You are shortlisted for our Summer Paid Internship (Stipend Rs 25,000/month). Pay Rs 2,500 refundable laptop dispatch fee within 2 hours to confirm your offer letter.",
        "message_hi": "बधाई हो! आपको हमारी समर पेड इंटर्नशिप (₹25,000/माह) के लिए चुना गया है। ऑफर लेटर पक्का करने के लिए 2 घंटे के भीतर ₹2,500 रिफंडेबल लैपटॉप डिस्पैच फीस जमा करें।",
        "correct_answer": "scam",
        "red_flags": [
            {"id": "lookalike_hr_domain", "en": "Spoofed HR domain 'tcs-hiring-portal.xyz' instead of official company domain", "hi": "आधिकारिक कंपनी डोमेन के बजाय नकली 'tcs-hiring-portal.xyz' डोमेन"},
            {"id": "laptop_deposit", "en": "Asks candidates to pay a 'refundable laptop/ID fee' in 2 hours", "hi": "2 घंटे में 'रिफंडेबल लैपटॉप फीस' जमा करने का दबाव"},
        ],
        "explanation_en": "Students and freshers are prime targets for fake internship offer letters demanding security deposits for laptops, ID cards, or training.",
        "explanation_hi": "छात्रों को अक्सर नकली ऑफर लेटर भेजकर लैपटॉप, ID कार्ड या ट्रेनिंग फीस के नाम पर ठगा जाता है।",
        "safety_tip_en": "Verify job/internship offers exclusively on the company's official career portal (e.g. tcs.com/careers).",
        "safety_tip_hi": "नौकरी या इंटर्नशिप ऑफर की पुष्टि केवल कंपनी के आधिकारिक करियर पोर्टल पर ही करें।",
        "xp_reward": 35,
    },
]

LEARNING_MODULES_DATA = [
    {
        "slug": "phishing-and-fake-kyc",
        "title_en": "Phishing Attacks & Fake KYC Links",
        "title_hi": "फिशिंग हमले और नकली KYC लिंक",
        "description_en": "Learn how scammers spoof banks, electricity boards, and government portals using lookalike URLs and fear tactics.",
        "description_hi": "जानें कि स्कैमर्स नकली लिंक और डर दिखाकर बैंक, बिजली विभाग और सरकारी पोर्टल की नकल कैसे करते हैं।",
        "category": "phishing",
        "difficulty": "Beginner",
        "duration_mins": 8,
        "xp_reward": 50,
        "content": {
            "key_points": [
                {
                    "title_en": "1. Anatomy of a Phishing Link",
                    "title_hi": "1. फिशिंग लिंक की पहचान",
                    "body_en": "Scammers register lookalike domains such as sbi-kyc-update.xyz or bit.ly short links instead of official .co.in / .gov.in / .com addresses.",
                    "body_hi": "स्कैमर्स आधिकारिक .co.in या .gov.in वेबसाइट के बजाय sbi-kyc-update.xyz जैसे मिलते-जुलते डोमेन या bit.ly शॉर्ट लिंक का उपयोग करते हैं।",
                },
                {
                    "title_en": "2. Manufactured Urgency",
                    "title_hi": "2. कृत्रिम जल्दबाजी और डर",
                    "body_en": "Phrases like 'account blocked tonight' or 'electricity cut at 9:30 PM' push victims to act before thinking.",
                    "body_hi": "'आज रात खाता बंद हो जाएगा' या '9:30 बजे बिजली कट जाएगी' जैसी बातें आपको सोचने का मौका दिए बिना क्लिक करने के लिए मजबूर करती हैं।",
                },
                {
                    "title_en": "3. Safe Verification Rule",
                    "title_hi": "3. सुरक्षित सत्यापन नियम",
                    "body_en": "Never click links inside unexpected SMS/WhatsApp messages. Open your official bank app or type the official domain manually.",
                    "body_hi": "अनपेक्षित SMS या WhatsApp लिंक पर कभी क्लिक न करें। हमेशा आधिकारिक ऐप खोलें या स्वयं सही वेबसाइट टाइप करें।",
                },
            ],
            "checklist": [
                {"en": "Inspect the exact domain before the first '/'", "hi": "पहले '/' से ठीक पहले वाले मुख्य डोमेन की जांच करें"},
                {"en": "Ignore KYC threats coming from 10-digit personal numbers", "hi": "10 अंकों के निजी मोबाइल नंबर से आई KYC धमकी पर भरोसा न करें"},
                {"en": "Never install remote-access apps like AnyDesk or TeamViewer", "hi": "AnyDesk या TeamViewer जैसे रिमोट-एक्सेस ऐप कभी इंस्टॉल न करें"},
            ],
        },
        "quiz": [
            {
                "id": "q1",
                "question_en": "Which domain is most likely an authentic Government of India portal?",
                "question_hi": "इनमें से कौन-सा डोमेन भारत सरकार का आधिकारिक पोर्टल होने की सबसे अधिक संभावना है?",
                "options_en": ["http://uidai-kyc-update.xyz", "https://myaadhaar.uidai.gov.in", "http://aadhaar-fast-link.top", "https://bit.ly/gov-kyc"],
                "options_hi": ["http://uidai-kyc-update.xyz", "https://myaadhaar.uidai.gov.in", "http://aadhaar-fast-link.top", "https://bit.ly/gov-kyc"],
                "correct_index": 1,
            },
            {
                "id": "q2",
                "question_en": "An SMS claims your electricity will be cut tonight and asks you to install AnyDesk. What should you do?",
                "question_hi": "एक SMS में आज रात बिजली कटने की बात कहकर AnyDesk इंस्टॉल करने को कहा गया है। आपको क्या करना चाहिए?",
                "options_en": ["Install AnyDesk quickly", "Call the personal mobile number in the SMS", "Ignore it and verify via your official utility app", "Share your debit card details"],
                "options_hi": ["जल्दी से AnyDesk इंस्टॉल करें", "SMS में दिए निजी नंबर पर कॉल करें", "इसे अनदेखा करें और आधिकारिक बिजली ऐप पर बिल जांचें", "अपना डेबिट कार्ड विवरण साझा करें"],
                "correct_index": 2,
            },
            {
                "id": "q3",
                "question_en": "Why do attackers use URL shorteners or '.xyz' domains in KYC messages?",
                "question_hi": "हमलावर KYC संदेशों में शॉर्ट लिंक या '.xyz' डोमेन का उपयोग क्यों करते हैं?",
                "options_en": ["To speed up bank servers", "To disguise fake websites and evade quick visual checks", "Because banks ran out of .com domains", "To reduce SMS character cost for RBI"],
                "options_hi": ["बैंक सर्वर तेज करने के लिए", "नकली वेबसाइट को छिपाने और पहचान से बचने के लिए", "क्योंकि बैंकों के पास .com डोमेन खत्म हो गए हैं", "RBI के खर्च कम करने के लिए"],
                "correct_index": 1,
            },
        ],
    },
    {
        "slug": "upi-qr-and-otp-fraud",
        "title_en": "UPI, QR Code & OTP Fraud Prevention",
        "title_hi": "UPI, QR कोड और OTP धोखाधड़ी से बचाव",
        "description_en": "Master the golden rule of UPI: PINs and QR scans are strictly for sending money, never for receiving refunds or payments.",
        "description_hi": "UPI का सुनहरा नियम समझें: UPI PIN और QR स्कैन केवल पैसे भेजने के लिए होते हैं, पैसे प्राप्त करने के लिए नहीं।",
        "category": "upi_otp",
        "difficulty": "Beginner",
        "duration_mins": 7,
        "xp_reward": 50,
        "content": {
            "key_points": [
                {
                    "title_en": "1. The Golden Rule of UPI PIN",
                    "title_hi": "1. UPI PIN का सुनहरा नियम",
                    "body_en": "You NEVER need to enter your UPI PIN, scan a QR code, or approve a collect request to receive money or cashback.",
                    "body_hi": "पैसे, रिफंड या कैशबैक प्राप्त करने के लिए आपको कभी भी UPI PIN डालने, QR स्कैन करने या कलेक्ट रिक्वेस्ट स्वीकार करने की जरूरत नहीं होती।",
                },
                {
                    "title_en": "2. Collect Request Deception",
                    "title_hi": "2. कलेक्ट रिक्वेस्ट का जाल",
                    "body_en": "Scammers send a 'Request Money' prompt labeled 'Cashback Received' — approving it deducts money from your account.",
                    "body_hi": "स्कैमर 'Cashback Received' लिखकर पैसे मांगने की रिक्वेस्ट भेजते हैं; इसे स्वीकार करते ही आपके खाते से पैसे कट जाते हैं।",
                },
                {
                    "title_en": "3. Wrong Transfer Trick",
                    "title_hi": "3. गलत ट्रांसफर का बहाना",
                    "body_en": "Fraudsters send fake SMS alerts claiming Rs 5,000 was sent by mistake and ask you to 'return' money before checking your real bank balance.",
                    "body_hi": "ठग नकली SMS भेजकर कहते हैं कि गलती से ₹5,000 आ गए हैं; हमेशा अपने बैंक ऐप में असली बैलेंस जांचें।",
                },
            ],
            "checklist": [
                {"en": "Never share any 4/6-digit OTP with callers claiming to be bank support", "hi": "बैंक सपोर्ट बनने वाले किसी भी कॉलर को OTP न बताएं"},
                {"en": "Read the UPI prompt carefully: 'Pay to' means money leaves your account", "hi": "UPI स्क्रीन ध्यान से पढ़ें: 'Pay to' का अर्थ है आपके खाते से पैसे कटेंगे"},
                {"en": "Verify accidental transfers directly inside your official bank statement", "hi": "किसी भी कथित ट्रांसफर की पुष्टि सीधे बैंक स्टेटमेंट में करें"},
            ],
        },
        "quiz": [
            {
                "id": "q1",
                "question_en": "When an online buyer sends you a QR code to pay you Rs 3,000, what happens if you scan it and enter your UPI PIN?",
                "question_hi": "जब कोई ऑनलाइन खरीदार आपको ₹3,000 देने के लिए QR कोड भेजे और आप उसे स्कैन करके UPI PIN डालें तो क्या होगा?",
                "options_en": ["You receive Rs 3,000", "Rs 3,000 is debited from YOUR account", "Your UPI gets verified", "Nothing happens"],
                "options_hi": ["आपको ₹3,000 मिलेंगे", "आपके खाते से ₹3,000 कट जाएंगे", "आपका UPI सत्यापित होगा", "कुछ नहीं होगा"],
                "correct_index": 1,
            },
            {
                "id": "q2",
                "question_en": "Someone calls saying they sent Rs 2,000 to your UPI by mistake. What is the first safe check?",
                "question_hi": "कोई कॉल करके कहता है कि उसने गलती से आपके UPI पर ₹2,000 भेज दिए। सबसे पहली सुरक्षित जांच क्या है?",
                "options_en": ["Send Rs 2,000 back immediately", "Open your official bank/UPI app and verify actual transaction history", "Share your OTP so they can reverse it", "Install screen sharing"],
                "options_hi": ["तुरंत ₹2,000 वापस भेज दें", "अपना आधिकारिक बैंक/UPI ऐप खोलकर असली ट्रांज़ैक्शन इतिहास जांचें", "OTP साझा करें ताकि वे रिवर्स कर सकें", "स्क्रीन शेयरिंग इंस्टॉल करें"],
                "correct_index": 1,
            },
            {
                "id": "q3",
                "question_en": "What is India's national helpline number to report financial cyber fraud immediately?",
                "question_hi": "वित्तीय साइबर धोखाधड़ी की तुरंत रिपोर्ट करने के लिए भारत का राष्ट्रीय हेल्पलाइन नंबर क्या है?",
                "options_en": ["1930", "1000", "1400", "1818"],
                "options_hi": ["1930", "1000", "1400", "1818"],
                "correct_index": 0,
            },
        ],
    },
    {
        "slug": "job-and-internship-scams",
        "title_en": "Job, Internship & Telegram Task Scams",
        "title_hi": "नौकरी, इंटर्नशिप और टेलीग्राम टास्क स्कैम",
        "description_en": "Protect students and job seekers from fake offer letters, laptop deposits, and 'like & earn' Telegram traps.",
        "description_hi": "छात्रों और नौकरी खोजने वालों को नकली ऑफर लेटर, लैपटॉप डिपॉजिट और 'लाइक एंड अर्न' टेलीग्राम जाल से बचाएं।",
        "category": "job_scam",
        "difficulty": "Intermediate",
        "duration_mins": 9,
        "xp_reward": 60,
        "content": {
            "key_points": [
                {
                    "title_en": "1. Pay-to-Work Trap",
                    "title_hi": "1. काम के बदले अग्रिम पैसे मांगने का जाल",
                    "body_en": "Scammers demand Rs 500-5,000 for registration, ID cards, verification, or laptop dispatch deposits.",
                    "body_hi": "ठग रजिस्ट्रेशन, ID कार्ड, वेरिफिकेशन या लैपटॉप डिस्पैच डिपॉजिट के नाम पर ₹500-5,000 मांगते हैं।",
                },
                {
                    "title_en": "2. Escalating Telegram Task Fraud",
                    "title_hi": "2. बढ़ते टेलीग्राम टास्क का लालच",
                    "body_en": "Initially victims receive Rs 150-300 for liking videos to build trust, then are pressured to invest Rs 10,000+ in 'prepaid merchant tasks'.",
                    "body_hi": "शुरू में भरोसा जीतने के लिए वीडियो लाइक करने पर ₹150-300 दिए जाते हैं, फिर 'प्रीपेड टास्क' में ₹10,000+ जमा कराए जाते हैं।",
                },
                {
                    "title_en": "3. Verifying Recruiters",
                    "title_hi": "3. नियोक्ता की असली पहचान जांचना",
                    "body_en": "Always check that HR emails come from the official corporate domain (not Gmail or .xyz) and confirm on the company's careers page.",
                    "body_hi": "सुनिश्चित करें कि HR ईमेल आधिकारिक कंपनी डोमेन से आया हो (Gmail या .xyz से नहीं) और करियर पेज पर जांच करें।",
                },
            ],
            "checklist": [
                {"en": "Never pay any deposit to receive an internship or job offer letter", "hi": "इंटर्नशिप या नौकरी के ऑफर लेटर के लिए कभी कोई डिपॉजिट न दें"},
                {"en": "Avoid 'daily Rs 5,000 for liking videos/reviews' offers", "hi": "'वीडियो/रिव्यू लाइक करके रोज़ ₹5,000 कमाने' जैसे ऑफर्स से दूर रहें"},
                {"en": "Verify company CIN/official careers page before sharing Aadhaar/PAN", "hi": "आधार/पैन साझा करने से पहले कंपनी की आधिकारिक वेबसाइट जांचें"},
            ],
        },
        "quiz": [
            {
                "id": "q1",
                "question_en": "What is the biggest red flag in an internship offer letter?",
                "question_hi": "किसी इंटर्नशिप ऑफर लेटर में सबसे बड़ा खतरा संकेत (रेड फ्लैग) क्या है?",
                "options_en": ["It asks for your resume", "It schedules a technical interview", "It demands a Rs 2,000 refundable laptop security fee via UPI", "It mentions a 2-month duration"],
                "options_hi": ["यह आपका रिज्यूमे मांगता है", "यह तकनीकी इंटरव्यू तय करता है", "यह UPI से ₹2,000 रिफंडेबल लैपटॉप सुरक्षा शुल्क मांगता है", "यह 2 महीने की अवधि बताता है"],
                "correct_index": 2,
            },
            {
                "id": "q2",
                "question_en": "Why do Telegram task scammers actually pay Rs 150-200 on the first day?",
                "question_hi": "टेलीग्राम टास्क स्कैमर पहले दिन ₹150-200 क्यों देते हैं?",
                "options_en": ["It is a genuine marketing agency", "To build false trust before asking for large prepaid deposits", "To pay government taxes", "Because YouTube sponsors them"],
                "options_hi": ["यह एक असली मार्केटिंग एजेंसी है", "बड़ी रकम जमा कराने से पहले झूठा भरोसा जीतने के लिए", "सरकारी टैक्स भरने के लिए", "क्योंकि YouTube उन्हें पैसे देता है"],
                "correct_index": 1,
            },
            {
                "id": "q3",
                "question_en": "Which email address is suspicious for an official corporate HR offer?",
                "question_hi": "किसी बड़ी कंपनी के आधिकारिक HR ऑफर के लिए कौन-सा ईमेल पता संदिग्ध है?",
                "options_en": ["careers@infosys.com", "hr-hiring@infosys-offer-desk.xyz", "university.placement@college.edu.in", "jobs@tcs.com"],
                "options_hi": ["careers@infosys.com", "hr-hiring@infosys-offer-desk.xyz", "university.placement@college.edu.in", "jobs@tcs.com"],
                "correct_index": 1,
            },
        ],
    },
    {
        "slug": "social-impersonation-and-parcel-scams",
        "title_en": "Social Impersonation, Parcel & Digital Arrest Scams",
        "title_hi": "सोशल मीडिया नकल, पार्सल और डिजिटल अरेस्ट स्कैम",
        "description_en": "Recognize fake police/customs 'digital arrest' threats, courier fee traps, and hacked friend emergency messages.",
        "description_hi": "नकली पुलिस/कस्टम्स 'डिजिटल अरेस्ट' धमकियों, कूरियर शुल्क जाल और हैक हुए दोस्त के नाम से आने वाले संदेशों को पहचानें।",
        "category": "parcel_impersonation",
        "difficulty": "Intermediate",
        "duration_mins": 9,
        "xp_reward": 60,
        "content": {
            "key_points": [
                {
                    "title_en": "1. 'Digital Arrest' Is 100% Fake",
                    "title_hi": "1. 'डिजिटल अरेस्ट' 100% फर्जी है",
                    "body_en": "Police, CBI, ED, or Customs NEVER detain citizens on WhatsApp/Skype video calls or ask for money to close a case.",
                    "body_hi": "पुलिस, CBI, ED या कस्टम्स कभी भी WhatsApp या Skype वीडियो कॉल पर किसी को हिरासत में नहीं लेते और न ही केस खत्म करने के लिए पैसे मांगते हैं।",
                },
                {
                    "title_en": "2. Friend-in-Trouble Impersonation",
                    "title_hi": "2. मुसीबत में दोस्त होने का नाटक",
                    "body_en": "Attackers clone profile photos or use AI voice notes claiming an accident/hospital crisis. Always call their original saved number first.",
                    "body_hi": "ठग परिचित की फोटो या AI आवाज का उपयोग कर अस्पताल की इमरजेंसी बताते हैं। हमेशा उनके असली सेव नंबर पर कॉल करके पुष्टि करें।",
                },
                {
                    "title_en": "3. Small Courier Fee Smishing",
                    "title_hi": "3. छोटे कूरियर शुल्क का जाल",
                    "body_en": "Fake India Post / FedEx SMS asking for Rs 10-25 redelivery fee harvest your full card details and OTP.",
                    "body_hi": "₹10-25 डिलीवरी शुल्क मांगने वाले नकली कूरियर SMS आपका पूरा कार्ड नंबर, CVV और OTP चुराने के लिए बनाए जाते हैं।",
                },
            ],
            "checklist": [
                {"en": "Disconnect immediately if anyone threatens 'digital arrest' over video call", "hi": "वीडियो कॉल पर 'डिजिटल अरेस्ट' की धमकी मिले तो तुरंत कॉल काट दें"},
                {"en": "Verify friend/family emergency requests with a direct voice call", "hi": "दोस्त या परिवार की आपातकालीन मांग की पुष्टि सीधे कॉल करके करें"},
                {"en": "Report suspicious numbers and messages on Chakshu / cybercrime.gov.in", "hi": "संदिग्ध नंबरों की रिपोर्ट Chakshu पोर्टल या cybercrime.gov.in पर करें"},
            ],
        },
        "quiz": [
            {
                "id": "q1",
                "question_en": "A caller wearing a police uniform on Skype says your Aadhaar was used in a parcel crime and demands Rs 50,000 bail. What is true?",
                "question_hi": "Skype पर पुलिस वर्दी में एक कॉलर कहता है कि आपके आधार से अवैध पार्सल भेजा गया है और ₹50,000 जमानत मांगता है। सच क्या है?",
                "options_en": ["It is a legal digital arrest", "Law enforcement never conducts digital arrests or collects bail on video calls", "You must stay on the call for 24 hours", "You should transfer half the amount"],
                "options_hi": ["यह कानूनी डिजिटल अरेस्ट है", "कानूनी एजेंसियां कभी वीडियो कॉल पर डिजिटल अरेस्ट या पैसे नहीं मांगतीं", "आपको 24 घंटे कॉल पर रहना होगा", "आपको आधी रकम भेजनी चाहिए"],
                "correct_index": 1,
            },
            {
                "id": "q2",
                "question_en": "A friend texts from a new number asking for Rs 10,000 urgently for an accident. What should you do first?",
                "question_hi": "कोई दोस्त नए नंबर से मैसेज करके एक्सीडेंट के लिए तुरंत ₹10,000 मांगता है। पहले क्या करें?",
                "options_en": ["Transfer immediately without checking", "Call their original saved contact number to confirm", "Send your ATM PIN", "Forward the message to strangers"],
                "options_hi": ["बिना जांचे तुरंत पैसे भेज दें", "पुष्टि के लिए उनके पुराने सेव किए गए नंबर पर कॉल करें", "अपना ATM PIN भेजें", "मैसेज दूसरों को फॉरवर्ड करें"],
                "correct_index": 1,
            },
            {
                "id": "q3",
                "question_en": "Why do fake parcel messages ask for just Rs 10 or Rs 25 instead of Rs 10,000?",
                "question_hi": "नकली पार्सल मैसेज ₹10,000 के बजाय सिर्फ ₹10 या ₹25 क्यों मांगते हैं?",
                "options_en": ["Courier charges are low", "To steal your card/UPI credentials once you enter them on the fake page", "Government subsidy", "To test internet speed"],
                "options_hi": ["कूरियर चार्ज कम होता है", "ताकि आप शक न करें और नकली पेज पर अपना कार्ड/OTP विवरण दर्ज कर दें", "सरकारी सब्सिडी", "इंटरनेट स्पीड जांचने के लिए"],
                "correct_index": 1,
            },
        ],
    },
]


def seed_database() -> None:
    """Populate initial scenarios, learning modules, and default guest learner safely."""
    with get_connection() as conn:
        # Ensure guest demo learner (id=1) exists for instant frictionless use
        existing_guest = conn.execute(
            "SELECT id FROM users WHERE email = ?", ("guest@cybershield.local",)
        ).fetchone()
        if not existing_guest:
            conn.execute(
                """
                INSERT INTO users (name, email, password_hash, language, role, xp, level)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "Community Learner",
                    "guest@cybershield.local",
                    hash_password("CyberShieldGuest!2026"),
                    "en",
                    "guest",
                    0,
                    1,
                ),
            )

        for item in SCENARIOS_DATA:
            conn.execute(
                """
                INSERT INTO scenarios (
                    slug, title_en, title_hi, category, difficulty, channel, sender,
                    message_en, message_hi, correct_answer, red_flags_json,
                    explanation_en, explanation_hi, safety_tip_en, safety_tip_hi, xp_reward
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(slug) DO NOTHING
                """,
                (
                    item["slug"],
                    item["title_en"],
                    item["title_hi"],
                    item["category"],
                    item["difficulty"],
                    item["channel"],
                    item["sender"],
                    item["message_en"],
                    item["message_hi"],
                    item["correct_answer"],
                    json.dumps(item["red_flags"], ensure_ascii=False),
                    item["explanation_en"],
                    item["explanation_hi"],
                    item["safety_tip_en"],
                    item["safety_tip_hi"],
                    item["xp_reward"],
                ),
            )

        for mod in LEARNING_MODULES_DATA:
            conn.execute(
                """
                INSERT INTO learning_modules (
                    slug, title_en, title_hi, description_en, description_hi,
                    category, difficulty, duration_mins, xp_reward, content_json, quiz_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(slug) DO NOTHING
                """,
                (
                    mod["slug"],
                    mod["title_en"],
                    mod["title_hi"],
                    mod["description_en"],
                    mod["description_hi"],
                    mod["category"],
                    mod["difficulty"],
                    mod["duration_mins"],
                    mod["xp_reward"],
                    json.dumps(mod["content"], ensure_ascii=False),
                    json.dumps(mod["quiz"], ensure_ascii=False),
                ),
            )


def calculate_level(xp: int) -> int:
    """Compute learner level from total XP."""
    return max(1, (xp // 100) + 1)


def award_xp_and_badges(conn: sqlite3.Connection, user_id: int, xp_delta: int) -> list[dict[str, str]]:
    """Add XP to a user, update level, and unlock any newly qualified badges."""
    row = conn.execute("SELECT xp FROM users WHERE id = ?", (user_id,)).fetchone()
    if not row:
        return []

    new_xp = int(row["xp"]) + max(0, xp_delta)
    new_level = calculate_level(new_xp)
    conn.execute("UPDATE users SET xp = ?, level = ? WHERE id = ?", (new_xp, new_level, user_id))

    scan_count = conn.execute(
        "SELECT COUNT(*) AS cnt FROM scan_history WHERE user_id = ?", (user_id,)
    ).fetchone()["cnt"]
    sim_correct = conn.execute(
        "SELECT COUNT(*) AS cnt FROM simulation_results WHERE user_id = ? AND is_correct = 1",
        (user_id,),
    ).fetchone()["cnt"]
    mods_done = conn.execute(
        "SELECT COUNT(*) AS cnt FROM lesson_progress WHERE user_id = ? AND completed = 1",
        (user_id,),
    ).fetchone()["cnt"]
    phishing_done = conn.execute(
        """
        SELECT COUNT(*) AS cnt FROM lesson_progress lp
        JOIN learning_modules lm ON lm.id = lp.module_id
        WHERE lp.user_id = ? AND lp.completed = 1 AND lm.category = 'phishing'
        """,
        (user_id,),
    ).fetchone()["cnt"]
    upi_done = conn.execute(
        """
        SELECT COUNT(*) AS cnt FROM lesson_progress lp
        JOIN learning_modules lm ON lm.id = lp.module_id
        WHERE lp.user_id = ? AND lp.completed = 1 AND lm.category = 'upi_otp'
        """,
        (user_id,),
    ).fetchone()["cnt"]

    badge_rules = [
        (
            scan_count >= 1,
            "first_scan",
            "First Threat Scan",
            "पहला खतरा स्कैन",
            "Completed your first scam message or URL scan.",
            "अपना पहला स्कैम संदेश या URL स्कैन पूरा किया।",
        ),
        (
            phishing_done >= 1,
            "phishing_detective",
            "Phishing Detective",
            "फिशिंग जासूस",
            "Completed the Phishing & Fake KYC module.",
            "फिशिंग और नकली KYC मॉड्यूल पूरा किया।",
        ),
        (
            upi_done >= 1,
            "upi_guardian",
            "UPI Guardian",
            "UPI रक्षक",
            "Mastered UPI, QR & OTP fraud prevention.",
            "UPI, QR और OTP धोखाधड़ी से बचाव में दक्षता हासिल की।",
        ),
        (
            sim_correct >= 5,
            "scam_spotter",
            "Scam Spotter",
            "स्कैम पहचानकर्ता",
            "Correctly solved 5 interactive scam simulations.",
            "5 इंटरैक्टिव स्कैम सिमुलेशन सही ढंग से हल किए।",
        ),
        (
            mods_done >= 4 and new_xp >= 200,
            "cyber_guardian",
            "Cyber Guardian",
            "साइबर रक्षक",
            "Completed all 4 Cyber Shield awareness modules.",
            "सभी 4 साइबर शील्ड जागरूकता मॉड्यूल पूरे किए।",
        ),
    ]

    newly_unlocked: list[dict[str, str]] = []
    for condition, badge_id, title_en, title_hi, desc_en, desc_hi in badge_rules:
        if not condition:
            continue
        cursor = conn.execute(
            """
            INSERT INTO user_achievements (user_id, badge_id, title_en, title_hi, description_en, description_hi)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(user_id, badge_id) DO NOTHING
            """,
            (user_id, badge_id, title_en, title_hi, desc_en, desc_hi),
        )
        if cursor.rowcount > 0:
            newly_unlocked.append(
                {"badge_id": badge_id, "title_en": title_en, "title_hi": title_hi}
            )

    return newly_unlocked
