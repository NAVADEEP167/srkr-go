/* =========================================================
   NIC 2026 — MULTILINGUAL USER MANUAL
   ---------------------------------------------------------
   • Opens automatically every time someone opens the NIC
     website (once per visit, so coming back from navigation
     doesn't pop it up again), and from the 📖 button.
   • Visitor picks their language first; it is remembered.
   • 7 short swipeable steps, with "read aloud" where the
     phone has a voice for that language.
   To add a language: copy one block in MANUAL_TEXT.
========================================================= */

(function () {
    "use strict";

    const STEP_ICONS = ["🙏", "📍", "👆", "🇮🇳", "🎉", "🚻", "🤝"];

    const MANUAL_TEXT = {
        en: {
            name: "English", speech: "en-IN",
            next: "Next", back: "Back", start: "Start exploring", listen: "Listen",
            steps: [
                ["Welcome to SRKR!", "This guide walks you to every NIC venue on campus."],
                ["Turn on location", "Switch on GPS and tap “Allow” when your phone asks."],
                ["Pick a place", "Tap a card: auditorium, food, hostel or S Block."],
                ["Follow the flag", "The flag is you. Walk along the line; a voice tells you where to turn."],
                ["You have arrived", "The app tells you when you reach. Room numbers are shown on the card."],
                ["Washrooms", "Under Quick facilities, tap Boys or Girls to reach the nearest washroom."],
                ["Need help?", "No GPS? Move to an open area, or ask any SRKR NSS volunteer."]
            ]
        },
        hi: {
            name: "हिन्दी", speech: "hi-IN",
            next: "आगे", back: "पीछे", start: "शुरू करें", listen: "सुनें",
            steps: [
                ["SRKR में आपका स्वागत है!", "यह गाइड आपको कैंपस के हर NIC स्थल तक ले जाएगी।"],
                ["लोकेशन चालू करें", "GPS चालू करें और फ़ोन पूछे तो “Allow” दबाएँ।"],
                ["जगह चुनें", "एक कार्ड दबाएँ: सभागार, भोजन, छात्रावास या S ब्लॉक।"],
                ["झंडे के साथ चलें", "झंडा आप हैं। रेखा पर चलें; आवाज़ बताएगी कहाँ मुड़ना है।"],
                ["आप पहुँच गए", "पहुँचने पर ऐप बताएगा। कमरा नंबर कार्ड पर दिए हैं।"],
                ["शौचालय", "Quick facilities में Boys या Girls दबाएँ और नज़दीकी शौचालय तक पहुँचें।"],
                ["मदद चाहिए?", "GPS नहीं मिल रहा? खुली जगह पर जाएँ, या किसी भी SRKR NSS स्वयंसेवक से पूछें।"]
            ]
        },
        te: {
            name: "తెలుగు", speech: "te-IN",
            next: "తర్వాత", back: "వెనుకకు", start: "ప్రారంభించండి", listen: "వినండి",
            steps: [
                ["SRKR కి స్వాగతం!", "ఈ గైడ్ మిమ్మల్ని క్యాంపస్‌లోని ప్రతి NIC ప్రదేశానికి తీసుకెళ్తుంది."],
                ["లొకేషన్ ఆన్ చేయండి", "GPS ఆన్ చేసి, ఫోన్ అడిగినప్పుడు “Allow” నొక్కండి."],
                ["ప్రదేశాన్ని ఎంచుకోండి", "ఒక కార్డ్ నొక్కండి: ఆడిటోరియం, భోజనం, హాస్టల్ లేదా S బ్లాక్."],
                ["జెండాను అనుసరించండి", "జెండా మీరే. గీత వెంట నడవండి; ఎక్కడ తిరగాలో వాయిస్ చెబుతుంది."],
                ["మీరు చేరుకున్నారు", "మీరు చేరుకున్నప్పుడు యాప్ చెబుతుంది. గది నంబర్లు కార్డ్‌పై ఉన్నాయి."],
                ["వాష్‌రూమ్‌లు", "Quick facilities లో Boys లేదా Girls నొక్కి, దగ్గరి వాష్‌రూమ్‌కు వెళ్ళండి."],
                ["సహాయం కావాలా?", "GPS అందకపోతే ఖాళీ ప్రదేశానికి వెళ్ళండి, లేదా ఏ SRKR NSS వాలంటీర్‌నైనా అడగండి."]
            ]
        },
        ta: {
            name: "தமிழ்", speech: "ta-IN",
            next: "அடுத்து", back: "பின்", start: "தொடங்குங்கள்", listen: "கேளுங்கள்",
            steps: [
                ["SRKR-க்கு வரவேற்கிறோம்!", "இந்த வழிகாட்டி வளாகத்தில் உள்ள ஒவ்வொரு NIC இடத்துக்கும் உங்களை அழைத்துச் செல்லும்."],
                ["இருப்பிடத்தை இயக்கவும்", "GPS-ஐ இயக்கி, தொலைபேசி கேட்கும்போது “Allow” அழுத்தவும்."],
                ["இடத்தைத் தேர்ந்தெடுக்கவும்", "ஒரு அட்டையை அழுத்தவும்: அரங்கம், உணவு, விடுதி அல்லது S பிளாக்."],
                ["கொடியைப் பின்தொடருங்கள்", "கொடி தான் நீங்கள். கோட்டின் வழியே நடங்கள்; எங்கு திரும்ப வேண்டும் என்று குரல் சொல்லும்."],
                ["நீங்கள் வந்து சேர்ந்துவிட்டீர்கள்", "நீங்கள் சேர்ந்ததும் ஆப் சொல்லும். அறை எண்கள் அட்டையில் உள்ளன."],
                ["கழிவறைகள்", "Quick facilities-இல் Boys அல்லது Girls அழுத்தி அருகிலுள்ள கழிவறைக்குச் செல்லுங்கள்."],
                ["உதவி வேண்டுமா?", "GPS கிடைக்கவில்லையா? திறந்த இடத்திற்குச் செல்லுங்கள், அல்லது SRKR NSS தன்னார்வலரிடம் கேளுங்கள்."]
            ]
        },
        kn: {
            name: "ಕನ್ನಡ", speech: "kn-IN",
            next: "ಮುಂದೆ", back: "ಹಿಂದೆ", start: "ಪ್ರಾರಂಭಿಸಿ", listen: "ಕೇಳಿ",
            steps: [
                ["SRKR ಗೆ ಸ್ವಾಗತ!", "ಈ ಮಾರ್ಗದರ್ಶಿ ನಿಮ್ಮನ್ನು ಕ್ಯಾಂಪಸ್‌ನ ಪ್ರತಿಯೊಂದು NIC ಸ್ಥಳಕ್ಕೂ ಕರೆದೊಯ್ಯುತ್ತದೆ."],
                ["ಲೊಕೇಶನ್ ಆನ್ ಮಾಡಿ", "GPS ಆನ್ ಮಾಡಿ, ಫೋನ್ ಕೇಳಿದಾಗ “Allow” ಒತ್ತಿ."],
                ["ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ", "ಒಂದು ಕಾರ್ಡ್ ಒತ್ತಿ: ಸಭಾಂಗಣ, ಊಟ, ವಸತಿ ನಿಲಯ ಅಥವಾ S ಬ್ಲಾಕ್."],
                ["ಧ್ವಜವನ್ನು ಅನುಸರಿಸಿ", "ಧ್ವಜವೇ ನೀವು. ಗೆರೆಯ ಉದ್ದಕ್ಕೂ ನಡೆಯಿರಿ; ಎಲ್ಲಿ ತಿರುಗಬೇಕೆಂದು ಧ್ವನಿ ಹೇಳುತ್ತದೆ."],
                ["ನೀವು ತಲುಪಿದ್ದೀರಿ", "ನೀವು ತಲುಪಿದಾಗ ಆಪ್ ತಿಳಿಸುತ್ತದೆ. ಕೊಠಡಿ ಸಂಖ್ಯೆಗಳು ಕಾರ್ಡ್‌ನಲ್ಲಿವೆ."],
                ["ಶೌಚಾಲಯಗಳು", "Quick facilities ನಲ್ಲಿ Boys ಅಥವಾ Girls ಒತ್ತಿ, ಹತ್ತಿರದ ಶೌಚಾಲಯಕ್ಕೆ ಹೋಗಿ."],
                ["ಸಹಾಯ ಬೇಕೇ?", "GPS ಸಿಗದಿದ್ದರೆ ತೆರೆದ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ, ಅಥವಾ ಯಾವುದೇ SRKR NSS ಸ್ವಯಂಸೇವಕರನ್ನು ಕೇಳಿ."]
            ]
        },
        ml: {
            name: "മലയാളം", speech: "ml-IN",
            next: "അടുത്തത്", back: "പിന്നോട്ട്", start: "തുടങ്ങാം", listen: "കേൾക്കുക",
            steps: [
                ["SRKR-ലേക്ക് സ്വാഗതം!", "ഈ ഗൈഡ് ക്യാമ്പസിലെ എല്ലാ NIC സ്ഥലങ്ങളിലേക്കും നിങ്ങളെ നയിക്കും."],
                ["ലൊക്കേഷൻ ഓൺ ചെയ്യുക", "GPS ഓൺ ചെയ്ത്, ഫോൺ ചോദിക്കുമ്പോൾ “Allow” അമർത്തുക."],
                ["സ്ഥലം തിരഞ്ഞെടുക്കുക", "ഒരു കാർഡ് അമർത്തുക: ഓഡിറ്റോറിയം, ഭക്ഷണം, ഹോസ്റ്റൽ അല്ലെങ്കിൽ S ബ്ലോക്ക്."],
                ["പതാക പിന്തുടരുക", "പതാകയാണ് നിങ്ങൾ. വരയിലൂടെ നടക്കുക; എവിടെ തിരിയണമെന്ന് ശബ്ദം പറയും."],
                ["നിങ്ങൾ എത്തി", "നിങ്ങൾ എത്തുമ്പോൾ ആപ്പ് അറിയിക്കും. മുറി നമ്പറുകൾ കാർഡിൽ ഉണ്ട്."],
                ["ശുചിമുറികൾ", "Quick facilities-ൽ Boys അല്ലെങ്കിൽ Girls അമർത്തി അടുത്തുള്ള ശുചിമുറിയിലേക്ക് പോകുക."],
                ["സഹായം വേണോ?", "GPS കിട്ടുന്നില്ലെങ്കിൽ തുറസ്സായ സ്ഥലത്തേക്ക് മാറുക, അല്ലെങ്കിൽ ഏതെങ്കിലും SRKR NSS വോളന്റിയറോട് ചോദിക്കുക."]
            ]
        },
        mr: {
            name: "मराठी", speech: "mr-IN",
            next: "पुढे", back: "मागे", start: "सुरू करा", listen: "ऐका",
            steps: [
                ["SRKR मध्ये आपले स्वागत!", "हे मार्गदर्शक तुम्हाला कॅम्पसमधील प्रत्येक NIC ठिकाणी घेऊन जाईल."],
                ["लोकेशन चालू करा", "GPS चालू करा आणि फोनने विचारल्यावर “Allow” दाबा."],
                ["ठिकाण निवडा", "एक कार्ड दाबा: सभागृह, जेवण, वसतिगृह किंवा S ब्लॉक."],
                ["झेंड्याच्या मागे चला", "झेंडा म्हणजे तुम्ही. रेषेवरून चाला; कुठे वळायचे ते आवाज सांगेल."],
                ["तुम्ही पोहोचलात", "पोहोचल्यावर ॲप सांगेल. खोली क्रमांक कार्डवर दिले आहेत."],
                ["स्वच्छतागृहे", "Quick facilities मध्ये Boys किंवा Girls दाबा आणि जवळच्या स्वच्छतागृहात जा."],
                ["मदत हवी आहे?", "GPS मिळत नसेल तर मोकळ्या जागी जा, किंवा कोणत्याही SRKR NSS स्वयंसेवकाला विचारा."]
            ]
        },
        bn: {
            name: "বাংলা", speech: "bn-IN",
            next: "পরবর্তী", back: "পিছনে", start: "শুরু করুন", listen: "শুনুন",
            steps: [
                ["SRKR-এ আপনাকে স্বাগতম!", "এই গাইড আপনাকে ক্যাম্পাসের প্রতিটি NIC স্থানে পৌঁছে দেবে।"],
                ["লোকেশন চালু করুন", "GPS চালু করুন এবং ফোন জিজ্ঞাসা করলে “Allow” চাপুন।"],
                ["জায়গা বেছে নিন", "একটি কার্ড চাপুন: অডিটোরিয়াম, খাবার, হোস্টেল বা S ব্লক।"],
                ["পতাকা অনুসরণ করুন", "পতাকাটিই আপনি। রেখা ধরে হাঁটুন; কোথায় ঘুরতে হবে কণ্ঠস্বর বলে দেবে।"],
                ["আপনি পৌঁছে গেছেন", "পৌঁছালে অ্যাপ জানিয়ে দেবে। রুম নম্বর কার্ডে দেওয়া আছে।"],
                ["শৌচাগার", "Quick facilities-এ Boys বা Girls চাপুন, কাছের শৌচাগারে যান।"],
                ["সাহায্য দরকার?", "GPS না পেলে খোলা জায়গায় যান, অথবা যেকোনো SRKR NSS স্বেচ্ছাসেবককে জিজ্ঞাসা করুন।"]
            ]
        },
        gu: {
            name: "ગુજરાતી", speech: "gu-IN",
            next: "આગળ", back: "પાછળ", start: "શરૂ કરો", listen: "સાંભળો",
            steps: [
                ["SRKR માં આપનું સ્વાગત છે!", "આ માર્ગદર્શિકા તમને કેમ્પસના દરેક NIC સ્થળે લઈ જશે."],
                ["લોકેશન ચાલુ કરો", "GPS ચાલુ કરો અને ફોન પૂછે ત્યારે “Allow” દબાવો."],
                ["સ્થળ પસંદ કરો", "એક કાર્ડ દબાવો: ઓડિટોરિયમ, ભોજન, હોસ્ટેલ અથવા S બ્લોક."],
                ["ધ્વજને અનુસરો", "ધ્વજ એટલે તમે. રેખા પર ચાલો; ક્યાં વળવું તે અવાજ કહેશે."],
                ["તમે પહોંચી ગયા", "પહોંચશો ત્યારે એપ જણાવશે. રૂમ નંબર કાર્ડ પર આપેલા છે."],
                ["શૌચાલય", "Quick facilities માં Boys અથવા Girls દબાવો અને નજીકના શૌચાલય સુધી જાઓ."],
                ["મદદ જોઈએ છે?", "GPS ન મળે તો ખુલ્લી જગ્યાએ જાઓ, અથવા કોઈપણ SRKR NSS સ્વયંસેવકને પૂછો."]
            ]
        },
        pa: {
            name: "ਪੰਜਾਬੀ", speech: "pa-IN",
            next: "ਅੱਗੇ", back: "ਪਿੱਛੇ", start: "ਸ਼ੁਰੂ ਕਰੋ", listen: "ਸੁਣੋ",
            steps: [
                ["SRKR ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ!", "ਇਹ ਗਾਈਡ ਤੁਹਾਨੂੰ ਕੈਂਪਸ ਦੀ ਹਰ NIC ਥਾਂ ਤੱਕ ਲੈ ਜਾਵੇਗੀ।"],
                ["ਲੋਕੇਸ਼ਨ ਚਾਲੂ ਕਰੋ", "GPS ਚਾਲੂ ਕਰੋ ਅਤੇ ਫ਼ੋਨ ਪੁੱਛੇ ਤਾਂ “Allow” ਦਬਾਓ।"],
                ["ਥਾਂ ਚੁਣੋ", "ਇੱਕ ਕਾਰਡ ਦਬਾਓ: ਆਡੀਟੋਰੀਅਮ, ਖਾਣਾ, ਹੋਸਟਲ ਜਾਂ S ਬਲਾਕ।"],
                ["ਝੰਡੇ ਦੇ ਪਿੱਛੇ ਚੱਲੋ", "ਝੰਡਾ ਤੁਸੀਂ ਹੋ। ਲਕੀਰ ਦੇ ਨਾਲ ਚੱਲੋ; ਆਵਾਜ਼ ਦੱਸੇਗੀ ਕਿ ਕਿੱਥੇ ਮੁੜਨਾ ਹੈ।"],
                ["ਤੁਸੀਂ ਪਹੁੰਚ ਗਏ", "ਪਹੁੰਚਣ 'ਤੇ ਐਪ ਦੱਸੇਗੀ। ਕਮਰਾ ਨੰਬਰ ਕਾਰਡ 'ਤੇ ਦਿੱਤੇ ਹਨ।"],
                ["ਪਖਾਨੇ", "Quick facilities ਵਿੱਚ Boys ਜਾਂ Girls ਦਬਾਓ ਅਤੇ ਨੇੜਲੇ ਪਖਾਨੇ ਤੱਕ ਜਾਓ।"],
                ["ਮਦਦ ਚਾਹੀਦੀ ਹੈ?", "GPS ਨਹੀਂ ਮਿਲਦਾ ਤਾਂ ਖੁੱਲ੍ਹੀ ਥਾਂ 'ਤੇ ਜਾਓ, ਜਾਂ ਕਿਸੇ ਵੀ SRKR NSS ਵਲੰਟੀਅਰ ਨੂੰ ਪੁੱਛੋ।"]
            ]
        },
        or: {
            name: "ଓଡ଼ିଆ", speech: "or-IN",
            next: "ଆଗକୁ", back: "ପଛକୁ", start: "ଆରମ୍ଭ କରନ୍ତୁ", listen: "ଶୁଣନ୍ତୁ",
            steps: [
                ["SRKR କୁ ସ୍ୱାଗତ!", "ଏହି ଗାଇଡ୍ ଆପଣଙ୍କୁ କ୍ୟାମ୍ପସର ପ୍ରତ୍ୟେକ NIC ସ୍ଥାନକୁ ନେଇଯିବ।"],
                ["ଲୋକେସନ୍ ଚାଲୁ କରନ୍ତୁ", "GPS ଚାଲୁ କରନ୍ତୁ ଏବଂ ଫୋନ୍ ପଚାରିଲେ “Allow” ଦବାନ୍ତୁ।"],
                ["ସ୍ଥାନ ବାଛନ୍ତୁ", "ଗୋଟିଏ କାର୍ଡ ଦବାନ୍ତୁ: ଅଡିଟୋରିୟମ୍, ଖାଦ୍ୟ, ହଷ୍ଟେଲ୍ କିମ୍ବା S ବ୍ଲକ୍।"],
                ["ପତାକାକୁ ଅନୁସରଣ କରନ୍ତୁ", "ପତାକା ହିଁ ଆପଣ। ରେଖା ଧରି ଚାଲନ୍ତୁ; କେଉଁଠି ବୁଲିବେ ସ୍ୱର କହିବ।"],
                ["ଆପଣ ପହଞ୍ଚିଗଲେ", "ପହଞ୍ଚିଲେ ଆପ୍ ଜଣାଇବ। ରୁମ୍ ନମ୍ବର କାର୍ଡରେ ଦିଆଯାଇଛି।"],
                ["ଶୌଚାଳୟ", "Quick facilities ରେ Boys କିମ୍ବା Girls ଦବାଇ ନିକଟତମ ଶୌଚାଳୟକୁ ଯାଆନ୍ତୁ।"],
                ["ସାହାଯ୍ୟ ଦରକାର?", "GPS ନ ମିଳିଲେ ଖୋଲା ସ୍ଥାନକୁ ଯାଆନ୍ତୁ, କିମ୍ବା ଯେକୌଣସି SRKR NSS ସ୍ୱେଚ୍ଛାସେବୀଙ୍କୁ ପଚାରନ୍ତୁ।"]
            ]
        }
    };

    const LANG_KEY = "nicManualLang";
    const SEEN_THIS_VISIT_KEY = "nicManualShownThisVisit";

    function store(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
    }
    function read(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    /* ---------------- BUILD OVERLAY ---------------- */
    const overlay = document.createElement("div");
    overlay.className = "nic-manual";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "NIC 2026 user guide");
    overlay.innerHTML = `
        <div class="nic-manual-card">
            <div class="tricolor"></div>
            <button type="button" class="nic-manual-close" aria-label="Close guide">✕</button>

            <section class="nic-manual-lang">
                <div class="nic-manual-hello">🙏</div>
                <h2>Choose your language</h2>
                <p class="nic-manual-sub">अपनी भाषा चुनें · మీ భాష ఎంచుకోండి · உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்</p>
                <div class="nic-lang-grid"></div>
            </section>

            <section class="nic-manual-steps" hidden>
                <div class="nic-manual-top">
                    <button type="button" class="nic-lang-switch">🌐 <span></span></button>
                    <span class="nic-step-count"></span>
                </div>
                <div class="nic-step-art"><span></span></div>
                <h2 class="nic-step-title"></h2>
                <p class="nic-step-text"></p>
                <button type="button" class="nic-listen" hidden>🔊 <span></span></button>
                <div class="nic-dots"></div>
                <div class="nic-manual-nav">
                    <button type="button" class="nic-btn-back"></button>
                    <button type="button" class="nic-btn-next"></button>
                </div>
            </section>
        </div>`;
    document.body.appendChild(overlay);

    const $ = (sel) => overlay.querySelector(sel);
    const langView = $(".nic-manual-lang");
    const stepView = $(".nic-manual-steps");
    const langGrid = $(".nic-lang-grid");
    const art = $(".nic-step-art span");
    const titleEl = $(".nic-step-title");
    const textEl = $(".nic-step-text");
    const countEl = $(".nic-step-count");
    const dots = $(".nic-dots");
    const backBtn = $(".nic-btn-back");
    const nextBtn = $(".nic-btn-next");
    const listenBtn = $(".nic-listen");
    const switchBtn = $(".nic-lang-switch");

    let lang = MANUAL_TEXT[read(LANG_KEY)] ? read(LANG_KEY) : null;
    let step = 0;

    Object.keys(MANUAL_TEXT).forEach((code) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "nic-lang-chip";
        b.lang = code;
        b.textContent = MANUAL_TEXT[code].name;
        b.addEventListener("click", () => chooseLanguage(code));
        langGrid.appendChild(b);
    });

    STEP_ICONS.forEach((_, i) => {
        const d = document.createElement("button");
        d.type = "button";
        d.className = "nic-dot";
        d.setAttribute("aria-label", `Step ${i + 1}`);
        d.addEventListener("click", () => showStep(i));
        dots.appendChild(d);
    });

    /* ---------------- VOICE ---------------- */
    function voiceFor(code) {
        if (!("speechSynthesis" in window)) return null;
        const want = MANUAL_TEXT[code].speech.toLowerCase();
        const voices = window.speechSynthesis.getVoices();
        return voices.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-") === want) ||
            voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(want.slice(0, 2))) ||
            null;
    }

    function stopVoice() {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }

    function speakStep() {
        const voice = voiceFor(lang);
        if (!voice) return;
        stopVoice();
        const [title, text] = MANUAL_TEXT[lang].steps[step];
        const u = new SpeechSynthesisUtterance(`${title}. ${text}`);
        u.voice = voice;
        u.lang = voice.lang;
        window.speechSynthesis.speak(u);
    }

    if ("speechSynthesis" in window) {
        window.speechSynthesis.onvoiceschanged = () => { if (lang && !overlay.hidden) render(); };
    }

    /* ---------------- RENDER ---------------- */
    function render() {
        const t = MANUAL_TEXT[lang];
        const [title, text] = t.steps[step];
        const last = step === STEP_ICONS.length - 1;

        overlay.querySelector(".nic-manual-card").lang = lang;
        art.textContent = STEP_ICONS[step];
        art.parentElement.classList.remove("pop");
        void art.parentElement.offsetWidth;          // restart animation
        art.parentElement.classList.add("pop");

        titleEl.textContent = title;
        textEl.textContent = text;
        countEl.textContent = `${step + 1} / ${STEP_ICONS.length}`;
        switchBtn.querySelector("span").textContent = t.name;

        /* step 1 offers a way straight in ("Start exploring"), so the guide
           never stands between a visitor and the venues */
        backBtn.textContent = step === 0 ? t.start : t.back;
        backBtn.classList.toggle("is-skip", step === 0);
        backBtn.style.visibility = "visible";
        nextBtn.textContent = last ? `${t.start} 🇮🇳` : `${t.next} →`;
        nextBtn.classList.toggle("is-last", last);

        listenBtn.hidden = !voiceFor(lang);
        listenBtn.querySelector("span").textContent = t.listen;

        dots.querySelectorAll(".nic-dot").forEach((d, i) => d.classList.toggle("active", i === step));
    }

    function showStep(i) {
        step = Math.max(0, Math.min(STEP_ICONS.length - 1, i));
        stopVoice();
        render();
    }

    function chooseLanguage(code) {
        lang = code;
        store(LANG_KEY, code);
        langView.hidden = true;
        stepView.hidden = false;
        showStep(0);
    }

    function open(forceLanguage) {
        overlay.hidden = false;
        document.body.classList.add("nic-manual-open");
        if (!lang || forceLanguage) {
            langView.hidden = false;
            stepView.hidden = true;
        } else {
            langView.hidden = true;
            stepView.hidden = false;
            showStep(0);
        }
    }

    function close() {
        stopVoice();
        overlay.hidden = true;
        document.body.classList.remove("nic-manual-open");
        try { sessionStorage.setItem(SEEN_THIS_VISIT_KEY, "1"); } catch (e) { /* ignore */ }
    }

    /* ---------------- EVENTS ---------------- */
    backBtn.addEventListener("click", () => { if (step === 0) close(); else showStep(step - 1); });
    nextBtn.addEventListener("click", () => {
        if (step === STEP_ICONS.length - 1) close();
        else showStep(step + 1);
    });
    listenBtn.addEventListener("click", speakStep);
    switchBtn.addEventListener("click", () => open(true));
    $(".nic-manual-close").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

    document.addEventListener("keydown", (e) => {
        if (overlay.hidden) return;
        if (e.key === "Escape") close();
        if (stepView.hidden) return;
        if (e.key === "ArrowRight") nextBtn.click();
        if (e.key === "ArrowLeft" && step > 0) showStep(step - 1);
    });

    // Swipe left / right between steps
    let touchX = null;
    stepView.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    stepView.addEventListener("touchend", (e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(dx) < 50) return;
        if (dx < 0 && step < STEP_ICONS.length - 1) showStep(step + 1);
        if (dx > 0 && step > 0) showStep(step - 1);
    }, { passive: true });

    document.querySelectorAll("[data-open-manual]").forEach((el) =>
        el.addEventListener("click", (e) => { e.preventDefault(); open(false); }));

    // Every new visit: open the guide straight away
    let shownThisVisit = false;
    try { shownThisVisit = sessionStorage.getItem(SEEN_THIS_VISIT_KEY) === "1"; } catch (e) { /* ignore */ }
    if (!shownThisVisit) open(false);
})();
