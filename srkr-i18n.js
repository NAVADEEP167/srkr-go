/* =========================================================
   SRKR Go — Telugu language switch (English ⇄ తెలుగు)
   ---------------------------------------------------------
   Translates the main screens (tab bar, Tools tab, the
   "Where do you want to go?" card, Campus info sheets) and the
   panels: feature panels, feedback, host reply, faculty finder,
   quick facilities, user manual and the developer card.
   Place names, faculty names, designations and phone numbers stay
   as they are, and so does anything people wrote ([data-no-te]).

   How it works: known English texts are swapped for Telugu
   (the originals are kept, so switching back is instant).
   New content (re-rendered Tools, opened sheets) is translated
   as it appears.  Choice is saved in localStorage "srkrLang".
   API: window.SRKRi18n = { lang(), set(lang), t(key, fallback), tr(text) }
========================================================= */
(function () {
    "use strict";

    if (window.SRKR_NIC_MODE || window.SRKR_EVENT_MODE) return;

    var KEY = "srkrLang";

    /* Strings used from code: t("share.button", "Share this place") */
    var KEYED = {
        "share.button": "ఈ ప్రదేశాన్ని షేర్ చేయండి",
        "share.text": "{place} దగ్గర కలుద్దాం — అక్కడికి నడవడానికి SRKR Go తెరవండి:",
        "share.copied": "లింక్ కాపీ అయింది — WhatsApp లేదా ఎక్కడైనా పేస్ట్ చేయండి.",
        "walk.min": "≈ {n} నిమి. నడక",
        "walk.here": "≈ 1 నిమి. నడక"
    };

    /* Exact English text → Telugu.  Keys may contain simple HTML (<b>, <small>). */
    var TE = {
        /* tab bar */
        "Home": "హోమ్", "Tools": "టూల్స్", "Alerts": "అలర్ట్స్", "Manual": "మాన్యువల్",

        /* app shell: top nav, dashboard, footer */
        "Events": "ఈవెంట్స్", "Find a place": "ప్రదేశం వెతకండి", "Find faculty": "అధ్యాపకులు",
        "Facilities": "సౌకర్యాలు", "Active now": "ఇప్పుడు యాక్టివ్", "Students used it": "వాడిన విద్యార్థులు",
        "Places mapped": "మ్యాప్‌లో ప్రదేశాలు", "Events this fortnight": "ఈ 2 వారాల ఈవెంట్స్",
        "Campus weather": "క్యాంపస్ వాతావరణం",
        "Late for class? Don't panic. Search any room, find your teacher and see what's on today.":
            "క్లాస్‌కి లేట్ అయ్యిందా? కంగారు వద్దు. ఏ గదినైనా వెతకండి, మీ టీచర్‌ని కనుగొనండి, ఈ రోజు ఏం జరుగుతోందో చూడండి.",
        "Explore": "అన్వేషించండి", "Campus": "క్యాంపస్", "Support": "సహాయం",
        "Quick facilities": "త్వరిత సౌకర్యాలు", "Explore campus": "క్యాంపస్ చూడండి",
        "Campus events": "క్యాంపస్ ఈవెంట్స్", "NIC 2026 camp": "NIC 2026 క్యాంప్",
        "Academic calendar": "అకడమిక్ క్యాలెండర్", "Help & emergency": "సహాయం & అత్యవసరం",
        "User manual": "యూజర్ మాన్యువల్", "Send feedback": "ఫీడ్‌బ్యాక్ పంపండి",
        "Campus alerts": "క్యాంపస్ అలర్ట్స్", "Install the app": "యాప్ ఇన్‌స్టాల్ చేయండి",

        /* home card */
        "Where do you want to go?": "మీరు ఎక్కడికి వెళ్లాలి?",
        "Choose a destination": "గమ్యం ఎంచుకోండి",
        "📍 Use My Location": "📍 నా లొకేషన్ వాడండి",
        "📍 Update My Location": "📍 నా లొకేషన్ అప్‌డేట్ చేయండి",
        "📍 Choose your destination": "📍 మీ గమ్యం ఎంచుకోండి",
        "🧭 Find My Route": "🧭 నా దారి చూపించు",
        "Start Navigation": "నావిగేషన్ ప్రారంభించండి",
        "Location": "ప్రదేశం",
        "💡 Nearby useful places": "💡 దగ్గరలో ఉపయోగపడే ప్రదేశాలు",
        "Share this place": "ఈ ప్రదేశాన్ని షేర్ చేయండి",

        /* Tools tab */
        "SRKR GO • TOOLS": "SRKR GO • టూల్స్",
        "What do you need?": "మీకు ఏం కావాలి?",
        "All": "అన్నీ", "🧭 Find": "🧭 వెతకండి", "🏫 Campus info": "🏫 క్యాంపస్ సమాచారం",
        "⭐ My stuff": "⭐ నావి", "❓ Help": "❓ సహాయం",
        "Find on campus": "క్యాంపస్‌లో వెతకండి", "Campus info": "క్యాంపస్ సమాచారం",
        "My stuff & community": "నావి & కమ్యూనిటీ", "Help": "సహాయం", "Recently used": "ఇటీవల వాడినవి",
        "Need help now?": "ఇప్పుడే సహాయం కావాలా?",
        "Anti-ragging · Women helpline · Grievances": "యాంటీ-ర్యాగింగ్ · మహిళా హెల్ప్‌లైన్ · ఫిర్యాదులు",
        "Call →": "కాల్ →",
        "No tool matches that. Try the search box on the Home tab for places and faculty.":
            "దీనికి సరిపోయే టూల్ లేదు. ప్రదేశాలు, అధ్యాపకుల కోసం హోమ్ ట్యాబ్‌లోని సెర్చ్ వాడండి.",

        "Find Faculty": "అధ్యాపకులను వెతకండి", "Search a teacher, walk to their room": "టీచర్‌ను వెతికి, వారి గదికి నడవండి",
        "Find Classroom": "క్లాస్‌రూమ్ వెతకండి", "Rooms, labs and floors": "గదులు, ల్యాబ్‌లు, అంతస్తులు",
        "Quick Facilities": "త్వరిత సౌకర్యాలు", "Nearest washroom, water, tea": "దగ్గరి వాష్‌రూమ్, నీళ్లు, టీ",
        "What's Near Me": "నా దగ్గర ఏమున్నాయి", "Places around you right now": "ఇప్పుడు మీ చుట్టూ ఉన్న ప్రదేశాలు",
        "Explore Campus": "క్యాంపస్ చూడండి", "Browse every block and spot": "ప్రతి బ్లాక్, ప్రదేశం చూడండి",
        "Block Info": "బ్లాక్ సమాచారం", "What is inside each block": "ప్రతి బ్లాక్‌లో ఏమున్నాయి",
        "Help & Emergency": "సహాయం & అత్యవసరం", "Anti-ragging, women helpline": "యాంటీ-ర్యాగింగ్, మహిళా హెల్ప్‌లైన్",
        "Campus Events": "క్యాంపస్ ఈవెంట్స్", "Live & upcoming, auto-updated": "జరుగుతున్నవి & రాబోయేవి, ఆటోమేటిక్ అప్‌డేట్",
        "Hostels": "హాస్టల్స్", "Wardens & hostel phones": "వార్డెన్లు & హాస్టల్ ఫోన్ నంబర్లు",
        "Academic Calendar": "అకడమిక్ క్యాలెండర్", "2026-27 for every year": "అన్ని సంవత్సరాలకు 2026-27",
        "Library": "లైబ్రరీ",
        "Student Clubs": "విద్యార్థి క్లబ్బులు", "Tech, arts, sports, NSS": "టెక్, కళలు, క్రీడలు, NSS",
        "Transport": "రవాణా", "Buses, fees, bus pass": "బస్సులు, ఫీజు, బస్ పాస్",
        "Well-being & Sports": "ఆరోగ్యం & క్రీడలు", "Counselling, medical, games": "కౌన్సెలింగ్, వైద్యం, ఆటలు",
        "Campus network, portals": "క్యాంపస్ నెట్‌వర్క్, పోర్టల్స్",
        "Favorites": "ఇష్టమైనవి", "Places you saved": "మీరు సేవ్ చేసిన ప్రదేశాలు",
        "Recent": "ఇటీవలివి", "Where you went lately": "ఇటీవల మీరు వెళ్లినవి",
        "Freshers Mode": "ఫ్రెషర్స్ మోడ్", "First-week guide to campus": "మొదటి వారం క్యాంపస్ గైడ్",
        "Campus Alerts": "క్యాంపస్ అలర్ట్స్", "Closures and notices": "మూసివేతలు, నోటీసులు",
        "Campus photos by students": "విద్యార్థులు తీసిన క్యాంపస్ ఫోటోలు",
        "Feedback": "అభిప్రాయం", "Report a wrong spot or idea": "తప్పు ప్రదేశం లేదా ఆలోచన చెప్పండి",
        "User Manual": "యూజర్ మాన్యువల్", "How SRKR Go works": "SRKR Go ఎలా పనిచేస్తుంది",
        "Developer": "డెవలపర్", "Who built SRKR Go": "SRKR Go ఎవరు తయారు చేశారు",

        /* Campus info sheets */
        "Help & emergency": "సహాయం & అత్యవసరం", "Academic calendar": "అకడమిక్ క్యాలెండర్",
        "Student clubs": "విద్యార్థి క్లబ్బులు", "Well-being & sports": "ఆరోగ్యం & క్రీడలు",
        "Start navigation": "నావిగేషన్ ప్రారంభించండి",
        "Save these numbers. Calls go straight from your phone.": "ఈ నంబర్లు సేవ్ చేసుకోండి. నొక్కితే మీ ఫోన్ నుంచే నేరుగా కాల్ వెళ్తుంది.",
        "Anti-Ragging Helpline": "యాంటీ-ర్యాగింగ్ హెల్ప్‌లైన్", "Women Helpline": "మహిళా హెల్ప్‌లైన్",
        "College office": "కాలేజీ ఆఫీస్", "Grievances": "ఫిర్యాదులు", "Online grievance form": "ఆన్‌లైన్ ఫిర్యాదు ఫారం",
        "National emergency": "జాతీయ అత్యవసర నంబర్", "On campus": "క్యాంపస్‌లో",
        "Zero-tolerance anti-ragging policy, with the Anti-Ragging Committee and EAGLE Club.":
            "ర్యాగింగ్‌ను అస్సలు సహించని విధానం — యాంటీ-ర్యాగింగ్ కమిటీ, EAGLE క్లబ్ ఉన్నాయి.",
        "Women Cell handles complaints confidentially.": "ఉమెన్ సెల్ ఫిర్యాదులను గోప్యంగా చూసుకుంటుంది.",
        "An on-campus medical room. Hostel wardens also give medical support.":
            "క్యాంపస్‌లో మెడికల్ రూమ్ ఉంది. హాస్టల్ వార్డెన్లు కూడా వైద్య సహాయం అందిస్తారు.",
        "Administrative Block": "అడ్మినిస్ట్రేటివ్ బ్లాక్",

        "Hostel Office": "హాస్టల్ ఆఫీస్", "Boys Hostel": "బాయ్స్ హాస్టల్", "Girls Hostel": "గర్ల్స్ హాస్టల్",
        "Hostels email": "హాస్టల్స్ ఈమెయిల్", "Hostel administration": "హాస్టల్ నిర్వహణ",
        "Chief Warden": "చీఫ్ వార్డెన్", "Warden – Boys": "వార్డెన్ – బాయ్స్", "Warden – Girls": "వార్డెన్ – గర్ల్స్",
        "Tip: type <b>warden</b> in the SRKR Go search to walk to a warden's room.":
            "చిట్కా: వార్డెన్ గదికి నడవడానికి SRKR Go సెర్చ్‌లో <b>warden</b> అని టైప్ చేయండి.",
        "Gym": "జిమ్",

        "Older calendars": "పాత క్యాలెండర్లు",

        "volumes": "పుస్తకాలు", "titles": "టైటిల్స్", "e-journals": "ఈ-జర్నల్స్", "PCs": "కంప్యూటర్లు",
        "A 4,160 m² fully automated RFID library. It has a Digital Learning Centre, a reading room, a book bank and a reference section.":
            "4,160 m² పూర్తిగా ఆటోమేటెడ్ RFID లైబ్రరీ. ఇందులో డిజిటల్ లెర్నింగ్ సెంటర్, రీడింగ్ రూమ్, బుక్ బ్యాంక్, రిఫరెన్స్ విభాగం ఉన్నాయి.",
        "Walk to the Library": "లైబ్రరీకి నడవండి", "OPAC · find a book": "OPAC · పుస్తకం వెతకండి",
        "Check real-time availability": "పుస్తకం ఉందో లేదో వెంటనే చూడండి",
        "Knimbus · e-library from home": "Knimbus · ఇంటి నుంచే ఈ-లైబ్రరీ", "NPTEL courses": "NPTEL కోర్సులు",
        "E-journals (IEEE, ASCE, Springer, Elsevier) open free on the campus LAN.":
            "ఈ-జర్నల్స్ (IEEE, ASCE, Springer, Elsevier) క్యాంపస్ LAN లో ఉచితంగా తెరుచుకుంటాయి.",

        "Technical clubs": "టెక్నికల్ క్లబ్బులు", "Professional societies": "ప్రొఫెషనల్ సొసైటీలు",
        "Arts & culture": "కళలు & సంస్కృతి", "Outreach": "సేవా కార్యక్రమాలు", "Sports clubs": "క్రీడా క్లబ్బులు",
        "Flagship events": "ముఖ్య ఈవెంట్లు",
        "<b>SAMAGRA</b>: the 3-day annual techno-cultural fest.": "<b>SAMAGRA</b>: 3 రోజుల వార్షిక టెక్నో-కల్చరల్ ఫెస్ట్.",
        "<b>JAITRA</b>: the national-level sports carnival, held every January.": "<b>JAITRA</b>: ప్రతి జనవరిలో జరిగే జాతీయ స్థాయి క్రీడా ఉత్సవం.",
        "<b>Hackathons & project expos</b>: held across departments all year.": "<b>హ్యాకథాన్లు & ప్రాజెక్ట్ ఎక్స్‌పోలు</b>: ఏడాది పొడవునా అన్ని విభాగాల్లో.",
        "<b>NSS special camps</b>: 7-day village camps.": "<b>NSS ప్రత్యేక క్యాంపులు</b>: 7 రోజుల గ్రామ క్యాంపులు.",
        "Campus events": "క్యాంపస్ ఈవెంట్స్",

        "College buses connect Bhimavaram and nearby towns. They reach campus at least 15 minutes before classes start.":
            "కాలేజీ బస్సులు భీమవరం, చుట్టుపక్కల ఊళ్లను కలుపుతాయి. క్లాసులు మొదలయ్యే కనీసం 15 నిమిషాల ముందే క్యాంపస్‌కు చేరుకుంటాయి.",
        "GPS-tracked buses": "GPS ట్రాకింగ్ ఉన్న బస్సులు", "Lady attendants": "మహిళా అటెండెంట్లు",
        "First-aid kits": "ప్రథమ చికిత్స కిట్లు", "Verified drivers": "ధృవీకరించిన డ్రైవర్లు",
        "Indicative yearly fee": "సుమారు వార్షిక ఫీజు", "Zone": "జోన్", "One-way · Round-trip": "ఒక వైపు · రెండు వైపులా",
        "<small>The college publishes the final fee each academic year. Confirm with the Transport office.</small>":
            "<small>తుది ఫీజును కాలేజీ ప్రతి విద్యా సంవత్సరం ప్రకటిస్తుంది. ట్రాన్స్‌పోర్ట్ ఆఫీస్‌లో నిర్ధారించుకోండి.</small>",
        "Get a bus pass": "బస్ పాస్ ఎలా పొందాలి",
        "Pick your boarding point from the route list.": "రూట్ లిస్ట్ నుంచి మీ బోర్డింగ్ పాయింట్ ఎంచుకోండి.",
        "Fill in the transport form at the Admin Block, or on the portal.": "అడ్మిన్ బ్లాక్‌లో లేదా పోర్టల్‌లో ట్రాన్స్‌పోర్ట్ ఫారం నింపండి.",
        "Pay the fee at Accounts, then get the receipt stamped at the Transport office.": "అకౌంట్స్‌లో ఫీజు కట్టి, రసీదుపై ట్రాన్స్‌పోర్ట్ ఆఫీస్‌లో స్టాంప్ వేయించుకోండి.",
        "Collect your bus pass with a QR-coded ID.": "QR కోడ్ ఉన్న ID తో మీ బస్ పాస్ తీసుకోండి.",
        "Transport office · Admin Block": "ట్రాన్స్‌పోర్ట్ ఆఫీస్ · అడ్మిన్ బ్లాక్", "Bus parking": "బస్ పార్కింగ్",

        "Student well-being": "విద్యార్థుల సంక్షేమం",
        "<b>Mental wellness</b>: confidential counselling, plus stress and anxiety support.": "<b>మానసిక ఆరోగ్యం</b>: గోప్యమైన కౌన్సెలింగ్, ఒత్తిడి, ఆందోళనకు సహాయం.",
        "<b>Physical health</b>: on-campus medical room, hospital tie-ups and health camps.": "<b>శారీరక ఆరోగ్యం</b>: క్యాంపస్ మెడికల్ రూమ్, ఆసుపత్రులతో ఒప్పందాలు, హెల్త్ క్యాంపులు.",
        "<b>Academic counselling</b>: faculty mentors and one-on-one advising.": "<b>అకడమిక్ కౌన్సెలింగ్</b>: ఫ్యాకల్టీ మెంటర్లు, వ్యక్తిగత సలహా.",
        "<b>Financial aid</b>: AP/Govt scholarships, merit awards and emergency help.": "<b>ఆర్థిక సహాయం</b>: AP/ప్రభుత్వ స్కాలర్‌షిప్‌లు, మెరిట్ అవార్డులు, అత్యవసర సహాయం.",
        "<b>Grievance redressal</b>: confidential, with timelines.": "<b>ఫిర్యాదుల పరిష్కారం</b>: గోప్యంగా, నిర్ణీత గడువులో.",
        "Sports & games": "క్రీడలు & ఆటలు",
        "Department of Physical Education. Head: <b>Dr. Ch. Hari Mohan</b>.": "ఫిజికల్ ఎడ్యుకేషన్ విభాగం. అధిపతి: <b>Dr. Ch. Hari Mohan</b>.",
        "Cricket Ground": "క్రికెట్ గ్రౌండ్", "Basketball Court": "బాస్కెట్‌బాల్ కోర్ట్", "Badminton Court": "బ్యాడ్మింటన్ కోర్ట్",
        "Tennis Court": "టెన్నిస్ కోర్ట్", "Pickleball Court": "పికిల్‌బాల్ కోర్ట్",

        "campus LAN": "క్యాంపస్ LAN", "outdoor Wi-Fi APs": "బయటి Wi-Fi పాయింట్లు", "PC CITI lab": "PCల CITI ల్యాబ్",
        "The Centre for IT Infrastructure (CITI) runs the campus network, the Wi-Fi and the CITI lab. Go there for Wi-Fi access or account problems.":
            "సెంటర్ ఫర్ IT ఇన్‌ఫ్రాస్ట్రక్చర్ (CITI) క్యాంపస్ నెట్‌వర్క్, Wi-Fi, CITI ల్యాబ్‌ను నడుపుతుంది. Wi-Fi యాక్సెస్ లేదా అకౌంట్ సమస్యలకు అక్కడికి వెళ్లండి.",
        "Digital services": "డిజిటల్ సేవలు",
        "<b>Microsoft 365</b>: an account for every student.": "<b>Microsoft 365</b>: ప్రతి విద్యార్థికి ఒక అకౌంట్.",
        "<b>CITI student portal</b>: registration, coursework and resources.": "<b>CITI స్టూడెంట్ పోర్టల్</b>: రిజిస్ట్రేషన్, కోర్స్‌వర్క్, రిసోర్సెస్.",
        "<b>Knimbus</b>: journals and e-books from home.": "<b>Knimbus</b>: ఇంటి నుంచే జర్నల్స్, ఈ-బుక్స్.",
        "<b>Plagiarism check</b>: for project reports and papers.": "<b>ప్లేజియరిజం చెక్</b>: ప్రాజెక్ట్ రిపోర్ట్స్, పేపర్ల కోసం.",
        "CITI Office (CSE Block)": "CITI ఆఫీస్ (CSE బ్లాక్)", "College portal": "కాలేజీ పోర్టల్",
        "Exams & results": "పరీక్షలు & ఫలితాలు", "Plagiarism check tool": "ప్లేజియరిజం చెక్ టూల్",
        "Source:": "మూలం:"
    };

    /* ---------- Panels: feature panels, feedback, host, faculty,
       quick facilities, user manual, developer card ---------- */
    var CAT_TE = {
        "Academic": "అకడమిక్", "Administration": "పరిపాలన", "Food & Refreshments": "ఆహారం & ఫలహారాలు",
        "Parking & Transport": "పార్కింగ్ & రవాణా", "Sports & Recreation": "క్రీడలు & వినోదం",
        "Student Activities": "విద్యార్థి కార్యకలాపాలు", "Research & Development": "పరిశోధన & అభివృద్ధి",
        "Campus Landmark": "క్యాంపస్ ల్యాండ్‌మార్క్", "Campus Facilities": "క్యాంపస్ సౌకర్యాలు",
        "Campus Entrance": "క్యాంపస్ ప్రవేశం", "Campus Services": "క్యాంపస్ సేవలు",
        "Campus area": "క్యాంపస్ ప్రాంతం", "Campus destination": "క్యాంపస్ గమ్యం"
    };
    var CAT_ICON = {
        "Academic": "🏫", "Administration": "🏢", "Food & Refreshments": "🍽️", "Parking & Transport": "🅿️",
        "Sports & Recreation": "🏃", "Student Activities": "🎓", "Research & Development": "🔬",
        "Campus Landmark": "📌", "Campus Facilities": "📍", "Campus Entrance": "🚪", "Campus Services": "🛠️"
    };

    var TE_PANELS = {
        /* Ask SRKR AI (srkr-ask.js); the answers themselves come in the student's language */
        "Ask SRKR AI": "SRKR AIని అడగండి", "Any question about the college": "కాలేజీ గురించి ఏ ప్రశ్న అయినా",
        "Answers from SRKR Go's campus data and srkrec.ac.in": "SRKR Go క్యాంపస్ సమాచారం, srkrec.ac.in నుంచి సమాధానాలు",
        "New chat": "కొత్త చాట్", "Can't find it?": "దొరకలేదా?", "Sources": "ఆధారాలు", "Navigate to": "ఇక్కడికి వెళ్ళండి:", "Thinking…": "ఆలోచిస్తోంది…",
        "Hi! Ask me anything about SRKR.": "హాయ్! SRKR గురించి ఏదైనా అడగండి.",
        "Rooms, faculty, food, buses, hostels, clubs, exams, admissions…": "గదులు, అధ్యాపకులు, ఫుడ్, బస్సులు, హాస్టళ్లు, క్లబ్బులు, పరీక్షలు, అడ్మిషన్లు…",
        "Where is the CSE HOD's room?": "CSE HOD గది ఎక్కడ?",
        "What can I eat in the canteen under ₹50?": "క్యాంటీన్‌లో ₹50 లోపు ఏమి తినొచ్చు?",
        "How do I get a bus pass?": "బస్ పాస్ ఎలా తీసుకోవాలి?",
        "Which clubs can I join?": "నేను ఏ క్లబ్బుల్లో చేరొచ్చు?",
        "Where is the nearest washroom to the Library?": "లైబ్రరీకి దగ్గర్లో వాష్‌రూమ్ ఎక్కడ?",
        "What is the anti-ragging helpline number?": "యాంటీ-ర్యాగింగ్ హెల్ప్‌లైన్ నంబర్ ఏమిటి?",
        "AI can make mistakes. Check fees, dates and rules with the college office. Don't type personal details. 10 questions a day.":
            "AI తప్పులు చేయొచ్చు. ఫీజులు, తేదీలు, నియమాలు కాలేజీ ఆఫీసులో సరిచూసుకోండి. వ్యక్తిగత వివరాలు టైప్ చేయకండి. రోజుకు 10 ప్రశ్నలు.",
        "You're offline. Connect to the internet to ask SRKR AI.": "మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. SRKR AIని అడగడానికి ఇంటర్నెట్ కనెక్ట్ చేయండి.",
        "Couldn't reach SRKR AI. Check your internet and try again.": "SRKR AIని చేరలేకపోయాం. ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.",
        "SRKR AI couldn't answer right now. Please try again.": "SRKR AI ఇప్పుడు సమాధానం ఇవ్వలేకపోయింది. మళ్ళీ ప్రయత్నించండి.",
        "The answer was cut off. Please ask again.": "సమాధానం మధ్యలో ఆగిపోయింది. మళ్ళీ అడగండి.",
        /* panel titles and subtitles */
        "Campus Alerts": "క్యాంపస్ అలర్ట్స్", "📢 Campus Alerts": "📢 క్యాంపస్ అలర్ట్స్", "🚧 Campus Alerts": "🚧 క్యాంపస్ అలర్ట్స్",
        "Official updates and important campus announcements.": "అధికారిక అప్‌డేట్లు, ముఖ్యమైన క్యాంపస్ ప్రకటనలు.",
        "Important temporary campus information.": "ముఖ్యమైన తాత్కాలిక క్యాంపస్ సమాచారం.",
        "Temporary notices such as closures and events.": "మూసివేతలు, ఈవెంట్ల వంటి తాత్కాలిక నోటీసులు.",
        "Block Info": "బ్లాక్ సమాచారం", "🏢 Block Information": "🏢 బ్లాక్ సమాచారం", "🏢 Campus Blocks": "🏢 క్యాంపస్ బ్లాకులు",
        "View verified information about campus blocks.": "క్యాంపస్ బ్లాకుల ధృవీకరించిన సమాచారం చూడండి.",
        "Floors, rooms and facilities of each block. You can also tap a building on the map.": "ప్రతి బ్లాక్‌లోని అంతస్తులు, గదులు, సౌకర్యాలు. మ్యాప్‌లో భవనాన్ని నొక్కి కూడా చూడవచ్చు.",
        "Select a block to view its verified floors, rooms and facilities.": "ధృవీకరించిన అంతస్తులు, గదులు, సౌకర్యాలు చూడటానికి ఒక బ్లాక్ ఎంచుకోండి.",
        "Search all verified blocks": "అన్ని ధృవీకరించిన బ్లాకులు వెతకండి",
        "Explore Campus": "క్యాంపస్ చూడండి", "🧭 Explore Campus": "🧭 క్యాంపస్ చూడండి", "🧭 Explore SRKR Campus": "🧭 SRKR క్యాంపస్ చూడండి",
        "Browse SRKR by category and discover places.": "వర్గాల వారీగా SRKR ప్రదేశాలు చూడండి.",
        "Browse places by category and start navigation.": "వర్గాల వారీగా ప్రదేశాలు చూసి దారి మొదలుపెట్టండి.",
        "Browse verified campus destinations by category.": "ధృవీకరించిన క్యాంపస్ గమ్యాలను వర్గాల వారీగా చూడండి.",
        "Find Classroom": "తరగతి గది వెతకండి", "🔎 Find My Classroom": "🔎 నా తరగతి గది వెతకండి",
        "Search classrooms and rooms from the campus directory.": "క్యాంపస్ డైరెక్టరీ నుంచి తరగతి గదులు, రూమ్‌లు వెతకండి.",
        "Search classrooms and rooms from the verified SRKR campus directory.": "ధృవీకరించిన SRKR క్యాంపస్ డైరెక్టరీ నుంచి తరగతి గదులు, రూమ్‌లు వెతకండి.",
        "Search a room, lab or office and get the block it belongs to.": "రూమ్, ల్యాబ్ లేదా ఆఫీస్ వెతికి అది ఏ బ్లాక్‌లో ఉందో తెలుసుకోండి.",
        "Start typing to search the campus directory.": "క్యాంపస్ డైరెక్టరీ వెతకడానికి టైప్ చేయడం మొదలుపెట్టండి.",
        "Freshers Mode": "ఫ్రెషర్స్ మోడ్", "🎓 Freshers mode": "🎓 ఫ్రెషర్స్ మోడ్", "🎓 I'm New Here": "🎓 నేను కొత్తగా వచ్చాను",
        "Welcome to SRKR": "SRKR కి స్వాగతం",
        "Week one, sorted. The spots every fresher needs first.": "మొదటి వారం సులువు. ప్రతి ఫ్రెషర్‌కి ముందుగా కావాల్సిన చోట్లు.",
        "New here? No stress. Start with these and you'll know your way around by Friday.": "కొత్తగా వచ్చారా? టెన్షన్ వద్దు. వీటితో మొదలుపెట్టండి, శుక్రవారానికి క్యాంపస్ మొత్తం తెలిసిపోతుంది.",
        "One-tap routes to the places new students need first.": "కొత్త విద్యార్థులకు మొదట అవసరమయ్యే ప్రదేశాలకు ఒక్క నొక్కుతో దారి.",
        "Start here when entering campus.": "క్యాంపస్‌లోకి వచ్చినప్పుడు ఇక్కడి నుంచి మొదలుపెట్టండి.",
        "Find the main administration block.": "ప్రధాన పరిపాలన బ్లాక్ కనుక్కోండి.",
        "Navigate to S Block and its academic facilities.": "S బ్లాక్, అందులోని అకడమిక్ సౌకర్యాలకు దారి.",
        "Find the campus library.": "క్యాంపస్ లైబ్రరీ కనుక్కోండి.",
        "Find the main campus food area.": "ప్రధాన క్యాంపస్ ఫుడ్ ఏరియా కనుక్కోండి.",
        "Find the campus medical facility.": "క్యాంపస్ వైద్య సౌకర్యం కనుక్కోండి.",
        "Find the campus gym.": "క్యాంపస్ జిమ్ కనుక్కోండి.",
        "Explore one of the campus landmarks.": "క్యాంపస్ ల్యాండ్‌మార్క్‌లలో ఒకటి చూడండి.",
        "Favorites": "ఇష్టమైనవి", "⭐ Favorites": "⭐ ఇష్టమైనవి", "⭐ No favorites yet.": "⭐ ఇంకా ఇష్టమైనవి లేవు.",
        "Keep your frequently used places nearby.": "తరచూ వాడే ప్రదేశాలను దగ్గరగా ఉంచుకోండి.",
        "Save places you use often for quick access.": "తరచూ వెళ్లే ప్రదేశాలను త్వరగా చేరడానికి సేవ్ చేయండి.",
        "Save places from Explore Campus and reach them quickly.": "క్యాంపస్ చూడండి నుంచి ప్రదేశాలు సేవ్ చేసి త్వరగా చేరండి.",
        "Add places from Explore Campus to find them quickly here.": "ఇక్కడ త్వరగా కనుగొనడానికి క్యాంపస్ చూడండి నుంచి ప్రదేశాలు జోడించండి.",
        "☆ Add to Favorites": "☆ ఇష్టమైనవాటిలో చేర్చండి", "★ Remove from Favorites": "★ ఇష్టమైనవాటి నుంచి తీసేయండి",
        "Recent": "ఇటీవలివి", "🕘 Recent Destinations": "🕘 ఇటీవలి గమ్యాలు", "No recent destinations": "ఇటీవలి గమ్యాలు లేవు",
        "Quickly return to places you recently navigated to.": "ఇటీవల వెళ్లిన ప్రదేశాలకు త్వరగా తిరిగి వెళ్లండి.",
        "Your last destinations, ready to navigate again.": "మీ చివరి గమ్యాలు, మళ్లీ వెళ్లడానికి సిద్ధం.",
        "Destinations you navigate to will appear here automatically.": "మీరు వెళ్లే గమ్యాలు ఇక్కడ ఆటోమేటిక్‌గా కనిపిస్తాయి.",
        "📍 What's Near Me": "📍 నా దగ్గర ఏమున్నాయి", "📍 Nearby Places": "📍 దగ్గరలోని ప్రదేశాలు",
        "Find useful places around your current location.": "మీ ప్రస్తుత స్థానం చుట్టూ ఉపయోగపడే ప్రదేశాలు కనుక్కోండి.",
        "Places around you. Needs GPS confirmation inside campus.": "మీ చుట్టూ ఉన్న ప్రదేశాలు. క్యాంపస్ లోపల GPS నిర్ధారణ అవసరం.",
        "Finding places near your current location...": "మీ ప్రస్తుత స్థానం దగ్గర ప్రదేశాలు వెతుకుతున్నాం...",
        "What's Near Me checks that you are inside SRKR campus before displaying nearby places.": "దగ్గరలోని ప్రదేశాలు చూపించే ముందు మీరు SRKR క్యాంపస్ లోపల ఉన్నారో లేదో నా దగ్గర ఏమున్నాయి చెక్ చేస్తుంది.",
        "GO FAN": "GO FAN", "📸 GO FAN": "📸 GO FAN",
        "Share your SRKR campus moments.": "మీ SRKR క్యాంపస్ క్షణాలను పంచుకోండి.",
        "Share your SRKR campus moments. Every photo needs host approval.": "మీ SRKR క్యాంపస్ క్షణాలను పంచుకోండి. ప్రతి ఫోటోకు హోస్ట్ ఆమోదం అవసరం.",
        "Share a campus photo. It appears after host approval.": "క్యాంపస్ ఫోటో పంచుకోండి. హోస్ట్ ఆమోదం తర్వాత కనిపిస్తుంది.",
        "Faculty": "అధ్యాపకులు", "Find Faculty": "అధ్యాపకులను వెతకండి", "Help": "సహాయం", "Features": "ఫీచర్లు",
        "Suggestions": "సూచనలు", "Campus": "క్యాంపస్", "Location": "స్థానం", "Install": "ఇన్‌స్టాల్",
        "Website": "వెబ్‌సైట్", "All": "అన్నీ", "Optional": "ఐచ్ఛికం", "Tip:": "చిట్కా:",

        /* list and card bits */
        "View": "చూడండి", "Navigate": "దారి చూపించు", "🧭 Navigate": "🧭 దారి చూపించు", "📍 Show on Map": "📍 మ్యాప్‌లో చూపించు",
        "Branch:": "బ్రాంచ్:", "Department:": "విభాగం:", "Role:": "పాత్ర:", "HOD for:": "HOD:", "Coordinator for:": "కోఆర్డినేటర్:",
        "Block": "బ్లాక్", "Floor": "అంతస్తు", "Room": "రూమ్", "Caption": "క్యాప్షన్", "Category": "వర్గం",
        "Destination": "గమ్యం", "Choose destination": "గమ్యం ఎంచుకోండి", "Filter destination": "గమ్యం ఫిల్టర్",
        "All destinations": "అన్ని గమ్యాలు", "Campus photo": "క్యాంపస్ ఫోటో",
        "Navigation to this block is not available yet.": "ఈ బ్లాక్‌కి దారి ఇంకా అందుబాటులో లేదు.",
        "Designation not provided": "హోదా ఇవ్వలేదు", "Branch not provided": "బ్రాంచ్ ఇవ్వలేదు", "Floor not provided": "అంతస్తు ఇవ్వలేదు", "Room number not provided": "రూమ్ నంబర్ ఇవ్వలేదు", "Subjects:": "సబ్జెక్టులు:",
        "No faculty found.": "అధ్యాపకులు ఎవరూ దొరకలేదు.", "Try another name or department.": "వేరే పేరు లేదా విభాగం ప్రయత్నించండి.",
        "Map location pending verification.": "మ్యాప్ స్థానం ఇంకా ధృవీకరించలేదు.",

        /* campus alerts */
        "Latest updates": "తాజా అప్‌డేట్లు", "Most recent first": "కొత్తవి ముందు", "↻ Refresh alerts": "↻ అలర్ట్స్ రిఫ్రెష్",
        "Loading campus alerts...": "క్యాంపస్ అలర్ట్స్ లోడ్ అవుతున్నాయి...",
        "🔒 Hosts: publish an alert": "🔒 హోస్ట్‌లు: అలర్ట్ ప్రచురించండి", "Publish campus announcement": "క్యాంపస్ ప్రకటన ప్రచురించండి",
        "Only publish verified campus information.": "ధృవీకరించిన క్యాంపస్ సమాచారం మాత్రమే ప్రచురించండి.",
        "Alert title": "అలర్ట్ శీర్షిక", "Announcement details": "ప్రకటన వివరాలు", "Location (optional)": "స్థానం (ఐచ్ఛికం)",
        "Alert duration": "అలర్ట్ వ్యవధి", "24 hours": "24 గంటలు", "7 days": "7 రోజులు", "30 days": "30 రోజులు",
        "No expiry": "గడువు లేదు", "No expiry set": "గడువు పెట్టలేదు", "Host password": "హోస్ట్ పాస్‌వర్డ్", "Publish alert": "అలర్ట్ ప్రచురించండి",
        "Publishing...": "ప్రచురిస్తున్నాం...", "Alert published successfully.": "అలర్ట్ విజయవంతంగా ప్రచురించబడింది.",
        "Couldn't publish the alert.": "అలర్ట్ ప్రచురించలేకపోయాం.", "Could not delete the alert.": "అలర్ట్ తొలగించలేకపోయాం.",
        "Complete the title, details and host password.": "శీర్షిక, వివరాలు, హోస్ట్ పాస్‌వర్డ్ పూర్తి చేయండి.",
        "Academic Notice": "అకడమిక్ నోటీసు", "Campus Event": "క్యాంపస్ ఈవెంట్", "Facility Update": "సౌకర్యాల అప్‌డేట్",
        "Temporary Closure": "తాత్కాలిక మూసివేత", "General Notice": "సాధారణ నోటీసు", "Campus Notice": "క్యాంపస్ నోటీసు",

        /* GO FAN */
        "JPEG, PNG or WebP · Maximum size: 4 MB": "JPEG, PNG లేదా WebP · గరిష్ఠ పరిమాణం: 4 MB",
        "Select a photo to begin.": "మొదలుపెట్టడానికి ఫోటో ఎంచుకోండి.", "Photo preview ready.": "ఫోటో ప్రివ్యూ సిద్ధం.",
        "Choose a valid JPEG, PNG or WebP photo.": "సరైన JPEG, PNG లేదా WebP ఫోటో ఎంచుకోండి.",
        "Photo exceeds the 4 MB upload limit.": "ఫోటో 4 MB పరిమితి కంటే పెద్దది.",
        "Submit for approval": "ఆమోదానికి పంపండి", "Uploading...": "అప్‌లోడ్ అవుతోంది...",
        "Submitted successfully. Waiting for host approval.": "విజయవంతంగా పంపబడింది. హోస్ట్ ఆమోదం కోసం వేచి ఉంది.",
        "Upload failed. Please try again.": "అప్‌లోడ్ విఫలమైంది. మళ్లీ ప్రయత్నించండి.",
        "Approved Photos": "ఆమోదించిన ఫోటోలు", "Loading approved photos...": "ఆమోదించిన ఫోటోలు లోడ్ అవుతున్నాయి...",
        "No approved photos yet.": "ఇంకా ఆమోదించిన ఫోటోలు లేవు.", "Gallery could not load.": "గ్యాలరీ లోడ్ కాలేదు.",
        "HOST ACCESS": "హోస్ట్ యాక్సెస్", "🔐 Host Approval Panel": "🔐 హోస్ట్ ఆమోద ప్యానెల్",
        "Only authorized hosts can review submissions.": "అనుమతి ఉన్న హోస్ట్‌లు మాత్రమే సమర్పణలను పరిశీలించగలరు.",
        "Open Host Queue": "హోస్ట్ క్యూ తెరవండి", "Refresh Host Queue": "హోస్ట్ క్యూ రిఫ్రెష్",
        "Loading pending submissions...": "పెండింగ్ సమర్పణలు లోడ్ అవుతున్నాయి...", "No pending submissions.": "పెండింగ్ సమర్పణలు లేవు.",
        "Approve": "ఆమోదించు", "Reject": "తిరస్కరించు", "Delete permanently": "శాశ్వతంగా తొలగించు",
        "Photo approved.": "ఫోటో ఆమోదించబడింది.", "Photo rejected.": "ఫోటో తిరస్కరించబడింది.",
        "Review failed. Check backend logs.": "పరిశీలన విఫలమైంది. బ్యాకెండ్ లాగ్స్ చూడండి.",
        "Delete failed. Check backend logs.": "తొలగింపు విఫలమైంది. బ్యాకెండ్ లాగ్స్ చూడండి.",
        "Could not open queue. Verify host password and backend.": "క్యూ తెరవలేకపోయాం. హోస్ట్ పాస్‌వర్డ్, బ్యాకెండ్ చూడండి.",
        "Host verification required.": "హోస్ట్ ధృవీకరణ అవసరం.",
        "Deleting approved photo...": "ఆమోదించిన ఫోటో తొలగిస్తున్నాం...",
        "Approved photo permanently deleted.": "ఆమోదించిన ఫోటో శాశ్వతంగా తొలగించబడింది.",
        "Could not delete the approved photo.": "ఆమోదించిన ఫోటో తొలగించలేకపోయాం.",

        /* feedback and host overlays */
        "Help Improve SRKR Go": "SRKR Go మెరుగుపరచడంలో సహాయం చేయండి", "✍️ Give Feedback": "✍️ అభిప్రాయం ఇవ్వండి",
        "Community Feedback": "కమ్యూనిటీ అభిప్రాయాలు", "👥 Community Feedback": "👥 కమ్యూనిటీ అభిప్రాయాలు",
        "A wrong spot, a missing room or a cool idea? Tell us. We read every one.": "తప్పు చోటు, కనిపించని గది లేదా మంచి ఐడియా? చెప్పండి. ప్రతిదీ చదువుతాం.",
        "Report wrong information, facility problems or ideas, and see what others reported.": "తప్పు సమాచారం, సౌకర్యాల సమస్యలు లేదా ఆలోచనలు చెప్పండి, ఇతరులు చెప్పినవి చూడండి.",
        "See what other SRKR Go users reported.": "ఇతర SRKR Go వాడుకరులు చెప్పినవి చూడండి.",
        "What would you like to report?": "మీరు ఏమి తెలియజేయాలనుకుంటున్నారు?", "Describe the issue": "సమస్యను వివరించండి",
        "Website Issue": "వెబ్‌సైట్ సమస్య", "Campus Information": "క్యాంపస్ సమాచారం", "Facility Problem": "సౌకర్యాల సమస్య", "Suggestion": "సూచన",
        "🐛 Website Issue": "🐛 వెబ్‌సైట్ సమస్య", "📍 Campus Information": "📍 క్యాంపస్ సమాచారం",
        "🚧 Facility Problem": "🚧 సౌకర్యాల సమస్య", "💡 Suggestion": "💡 సూచన", "Feedback": "అభిప్రాయం",
        "🔴 Open": "🔴 తెరిచి ఉంది", "🟡 Reviewing": "🟡 పరిశీలనలో", "🟢 Fixed": "🟢 సరిచేశాం",
        "Submit Feedback": "అభిప్రాయం పంపండి", "Submitting...": "పంపుతున్నాం...",
        "✓ Feedback submitted successfully.": "✓ అభిప్రాయం విజయవంతంగా పంపబడింది.",
        "Couldn't submit feedback. Please try again.": "అభిప్రాయం పంపలేకపోయాం. మళ్లీ ప్రయత్నించండి.",
        "Please describe the issue clearly.": "దయచేసి సమస్యను స్పష్టంగా వివరించండి.",
        "Loading community feedback...": "కమ్యూనిటీ అభిప్రాయాలు లోడ్ అవుతున్నాయి...",
        "No feedback yet": "ఇంకా అభిప్రాయాలు లేవు", "Be the first to help improve SRKR Go.": "SRKR Go మెరుగుపరచడంలో మొదటివారు కండి.",
        "True": "నిజం", "False": "తప్పు", "Delete": "తొలగించు", "↩️ Host Reply": "↩️ హోస్ట్ జవాబు",
        "Just now": "ఇప్పుడే", "1 minute ago": "1 నిమిషం క్రితం", "1 hour ago": "1 గంట క్రితం", "1 day ago": "1 రోజు క్రితం",
        "1 week ago": "1 వారం క్రితం", "1 month ago": "1 నెల క్రితం",
        "Reply to Feedback": "అభిప్రాయానికి జవాబు", "Your reply": "మీ జవాబు", "Verify Host": "హోస్ట్ ధృవీకరించండి",
        "Post Host Reply": "హోస్ట్ జవాబు పోస్ట్ చేయండి",
        "Host verification is required before posting a reply.": "జవాబు పోస్ట్ చేసే ముందు హోస్ట్ ధృవీకరణ అవసరం.",
        "Enter the host password.": "హోస్ట్ పాస్‌వర్డ్ ఇవ్వండి.", "Write a reply first.": "ముందు జవాబు రాయండి.",
        "Couldn't post the reply.": "జవాబు పోస్ట్ చేయలేకపోయాం.", "Host verification failed.": "హోస్ట్ ధృవీకరణ విఫలమైంది.",
        "You are not the host. Mind your own business.": "మీరు హోస్ట్ కాదు. మీ పని మీరు చూసుకోండి.",
        "Delete Feedback?": "అభిప్రాయం తొలగించాలా?", "Confirm Delete": "తొలగింపు నిర్ధారించండి", "Deleting...": "తొలగిస్తున్నాం...",
        "Enter the host password to permanently delete this feedback. This action cannot be undone.": "ఈ అభిప్రాయాన్ని శాశ్వతంగా తొలగించడానికి హోస్ట్ పాస్‌వర్డ్ ఇవ్వండి. దీన్ని వెనక్కి తీసుకోలేరు.",
        "Could not delete this feedback.": "ఈ అభిప్రాయాన్ని తొలగించలేకపోయాం.",
        "Invalid feedback. Close this popup and try again.": "చెల్లని అభిప్రాయం. ఈ పాపప్ మూసి మళ్లీ ప్రయత్నించండి.",
        "Deletion failed. Check the database permissions and try again.": "తొలగింపు విఫలమైంది. డేటాబేస్ అనుమతులు చూసి మళ్లీ ప్రయత్నించండి.",

        /* faculty finder */
        "👨‍🏫 Faculty Finder": "👨‍🏫 అధ్యాపకుల శోధన", "Department directory": "విభాగాల డైరెక్టరీ",
        "Shows each teacher's department block, not where they are right now. Rooms can change, so check at the department office if you can't find them.": "ప్రతి అధ్యాపకుని విభాగం బ్లాక్ చూపిస్తుంది, వారు ఇప్పుడు ఎక్కడ ఉన్నారో కాదు. గదులు మారవచ్చు, కనిపించకపోతే విభాగం కార్యాలయంలో అడగండి.",
        "Search by name, department or block. This shows the faculty block, not a live personal location.": "పేరు, విభాగం లేదా బ్లాక్‌తో వెతకండి. ఇది అధ్యాపకుల బ్లాక్ చూపిస్తుంది, వ్యక్తిగత లైవ్ స్థానం కాదు.",
        "That department's block hasn't been surveyed on the map yet, so Show on Map and Navigate stay disabled.": "ఆ విభాగం బ్లాక్ ఇంకా మ్యాప్‌లో సర్వే కాలేదు, కాబట్టి మ్యాప్‌లో చూపించు, దారి చూపించు పనిచేయవు.",
        "Show on Map and Navigate are disabled until a valid campus destination is available.": "సరైన క్యాంపస్ గమ్యం అందుబాటులోకి వచ్చే వరకు మ్యాప్‌లో చూపించు, దారి చూపించు పనిచేయవు.",

        /* quick facilities */
        "Quick Facilities": "త్వరిత సౌకర్యాలు", "Choose a nearby facility": "దగ్గరలోని సౌకర్యం ఎంచుకోండి",
        "Finds the nearest water refill, boys or girls washroom, canteen, library, parking or first aid, then starts the route.": "దగ్గరలోని వాటర్ రీఫిల్, బాలుర లేదా బాలికల వాష్‌రూమ్, క్యాంటీన్, లైబ్రరీ, పార్కింగ్ లేదా ప్రథమ చికిత్స కనుక్కొని దారి మొదలుపెడుతుంది.",
        "Water Refill Unit": "వాటర్ రీఫిల్ యూనిట్", "Boys Washroom": "బాలుర వాష్‌రూమ్", "Girls Washroom": "బాలికల వాష్‌రూమ్",
        "Canteen": "క్యాంటీన్", "Library": "లైబ్రరీ", "Parking": "పార్కింగ్", "First Aid": "ప్రథమ చికిత్స",
        "Find nearest available unit": "దగ్గరలోని యూనిట్ కనుక్కోండి", "Nearest verified location": "దగ్గరలోని ధృవీకరించిన స్థానం",
        "Navigate to the canteen entrance": "క్యాంటీన్ ప్రవేశానికి దారి", "Navigate to the library entrance": "లైబ్రరీ ప్రవేశానికి దారి",
        "Find the nearest mapped parking area": "మ్యాప్‌లో ఉన్న దగ్గరలోని పార్కింగ్ కనుక్కోండి",
        "Find a mapped first-aid location": "మ్యాప్‌లో ఉన్న ప్రథమ చికిత్స స్థానం కనుక్కోండి",
        "NEAREST VERIFIED FACILITY": "దగ్గరలోని ధృవీకరించిన సౌకర్యం", "Nearest verified facility": "దగ్గరలోని ధృవీకరించిన సౌకర్యం",
        "🏢 Block": "🏢 బ్లాక్", "🚹 Boys washroom floor": "🚹 బాలుర వాష్‌రూమ్ అంతస్తు", "🚺 Girls washroom floor": "🚺 బాలికల వాష్‌రూమ్ అంతస్తు",
        "🚹 Boys washrooms in this block": "🚹 ఈ బ్లాక్‌లో బాలుర వాష్‌రూమ్‌లు", "🚺 Girls washrooms in this block": "🚺 ఈ బ్లాక్‌లో బాలికల వాష్‌రూమ్‌లు",
        "🏬 Floor / Area": "🏬 అంతస్తు / ప్రాంతం", "📍 Walking distance": "📍 నడక దూరం", "📍 Approximate map distance": "📍 మ్యాప్‌పై సుమారు దూరం",
        "Navigation": "దారి", "Road-network route available": "రోడ్ నెట్‌వర్క్ దారి అందుబాటులో ఉంది",
        "Route not confirmed by road network": "రోడ్ నెట్‌వర్క్ దారి నిర్ధారించలేదు", "Floor not listed": "అంతస్తు ఇవ్వలేదు",
        "Not listed in campus data": "క్యాంపస్ డేటాలో లేదు", "Block details not listed": "బ్లాక్ వివరాలు లేవు",
        "Floor details not listed": "అంతస్తు వివరాలు లేవు", "Distance unavailable": "దూరం తెలియదు",
        "Exact mapped facility pin": "మ్యాప్‌లో ఖచ్చితమైన సౌకర్యం పిన్",
        "Navigation will start when GPS confirms you are inside SRKR campus.": "మీరు SRKR క్యాంపస్ లోపల ఉన్నారని GPS నిర్ధారించగానే దారి మొదలవుతుంది.",

        /* user manual */
        "User Manual": "వాడుక గైడ్", "SRKR GO • QUICK GUIDE": "SRKR GO • త్వరిత గైడ్",
        "A simple guide to finding places and exploring SRKR campus.": "ప్రదేశాలు కనుగొనడానికి, SRKR క్యాంపస్ చూడటానికి సులభమైన గైడ్.",
        "No match. Try another word, like location, water or offline.": "ఏదీ దొరకలేదు. location, water, offline లాంటి వేరే పదం ప్రయత్నించండి.",
        "What's new": "కొత్తవి", "Latest upgrades to SRKR Go.": "SRKR Go తాజా మెరుగుదలలు.",
        "Voice guidance": "వాయిస్ గైడెన్స్", "Voice guidance.": "వాయిస్ గైడెన్స్.",
        "Turns are spoken and your phone vibrates near a turn. Use the 🔊 button on the navigation card to mute.": "మలుపులు మాటల్లో చెబుతాం, మలుపు దగ్గర ఫోన్ వైబ్రేట్ అవుతుంది. మ్యూట్ చేయడానికి నావిగేషన్ కార్డ్‌పై 🔊 బటన్ వాడండి.",
        "Turns are spoken while you navigate. Use the 🔊 button on the navigation card to mute.": "మీరు నడుస్తుండగా మలుపులు మాటల్లో చెబుతాం. మ్యూట్ చేయడానికి నావిగేషన్ కార్డ్‌పై 🔊 బటన్ వాడండి.",
        "Colour-coded map.": "రంగుల మ్యాప్.",
        "Academic, administration, sports, food and parking areas each have their own colour.": "అకడమిక్, పరిపాలన, క్రీడలు, ఆహారం, పార్కింగ్ ప్రాంతాలకు ఒక్కోదానికి ఒక్కో రంగు ఉంది.",
        "Install the app.": "యాప్ ఇన్‌స్టాల్ చేయండి.", "Add SRKR Go to your home screen. See the Install section.": "SRKR Go ని హోమ్ స్క్రీన్‌కి జోడించండి. ఇన్‌స్టాల్ విభాగం చూడండి.",
        "Search this manual.": "ఈ గైడ్‌లో వెతకండి.", "Use the search box above to jump to any topic.": "ఏ అంశానికైనా వెళ్లడానికి పైన ఉన్న సెర్చ్ బాక్స్ వాడండి.",
        "Pull the lamp string at the top of the page.": "పేజీ పైన ఉన్న దీపం తాడు లాగండి.",
        "Say or type things like \"take me to the library\" or \"where is the AICTE lab\". You can also search labs inside blocks, such as DBMS.": "\"take me to the library\" లేదా \"where is the AICTE lab\" లాగా చెప్పండి లేదా టైప్ చేయండి. బ్లాకుల లోపల ఉన్న DBMS లాంటి ల్యాబ్‌లను కూడా వెతకవచ్చు.",
        "Voice & smart search": "వాయిస్ & స్మార్ట్ సెర్చ్", "Light & dark mode": "లైట్ & డార్క్ మోడ్",
        "1. Find a destination": "1. గమ్యం కనుక్కోండి", "2. Explore SRKR Go features": "2. SRKR Go ఫీచర్లు చూడండి",
        "3. Location and access tips": "3. స్థానం, అనుమతి చిట్కాలు", "4. Install SRKR Go": "4. SRKR Go ఇన్‌స్టాల్ చేయండి",
        "5. Help & troubleshooting": "5. సహాయం & సమస్యల పరిష్కారం",
        "Use the main navigation card.": "ప్రధాన నావిగేషన్ కార్డ్ వాడండి.",
        "Search for a place.": "ప్రదేశం వెతకండి.",
        "Type a building, classroom, facility or campus location in the search box. You can also choose a destination from the category list below it.": "సెర్చ్ బాక్స్‌లో భవనం, తరగతి గది, సౌకర్యం లేదా క్యాంపస్ స్థానం టైప్ చేయండి. దాని కింద ఉన్న వర్గాల జాబితా నుంచి కూడా గమ్యం ఎంచుకోవచ్చు.",
        "Choose your destination.": "మీ గమ్యం ఎంచుకోండి.", "Select the matching suggestion or dropdown option.": "సరిపోయే సూచన లేదా డ్రాప్‌డౌన్ ఎంపిక ఎంచుకోండి.",
        "Follow the map.": "మ్యాప్‌ని అనుసరించండి.",
        "Use the displayed route and navigation guidance to move towards your destination.": "చూపిన దారి, నావిగేషన్ సూచనలతో మీ గమ్యం వైపు వెళ్లండి.",
        "Location tips": "స్థానం చిట్కాలు", "For location-based features to work smoothly.": "స్థానం ఆధారిత ఫీచర్లు సాఫీగా పనిచేయడానికి.",
        "Allow location access when your browser asks for it.": "బ్రౌజర్ అడిగినప్పుడు లొకేషన్ అనుమతి ఇవ్వండి.",
        "Keep your device location service enabled while using current-location features.": "ప్రస్తుత స్థానం ఫీచర్లు వాడేటప్పుడు ఫోన్ లొకేషన్ ఆన్‌లో ఉంచండి.",
        "If your position is not detected correctly, move to a place with a clearer GPS signal and try again.": "మీ స్థానం సరిగ్గా దొరకకపోతే, GPS సిగ్నల్ బాగా ఉన్న చోటికి వెళ్లి మళ్లీ ప్రయత్నించండి.",
        "Select a destination before requesting a route. Location access is needed for features that use your current position.": "దారి అడిగే ముందు గమ్యం ఎంచుకోండి. మీ ప్రస్తుత స్థానం వాడే ఫీచర్లకు లొకేషన్ అనుమతి అవసరం.",
        "Install SRKR Go": "SRKR Go ఇన్‌స్టాల్ చేయండి", "Use it like a normal app.": "సాధారణ యాప్ లాగా వాడండి.",
        "Android (Chrome).": "Android (Chrome).", "Tap the install button below, or ⋮ → Install app.": "కింద ఉన్న ఇన్‌స్టాల్ బటన్ నొక్కండి, లేదా ⋮ → Install app.",
        "iPhone (Safari).": "iPhone (Safari).", "Tap Share → Add to Home Screen.": "Share → Add to Home Screen నొక్కండి.",
        "Laptop (Chrome or Edge).": "ల్యాప్‌టాప్ (Chrome లేదా Edge).", "Click the install icon in the address bar.": "అడ్రస్ బార్‌లో ఇన్‌స్టాల్ ఐకాన్ క్లిక్ చేయండి.",
        "Quick fixes for common problems.": "సాధారణ సమస్యలకు త్వరిత పరిష్కారాలు.",
        "My location isn't detected": "నా స్థానం దొరకడం లేదు",
        "Allow location access, switch on your phone's location, and move to an open area for a few seconds. Indoors, GPS can be weak.": "లొకేషన్ అనుమతి ఇవ్వండి, ఫోన్ లొకేషన్ ఆన్ చేయండి, కొన్ని సెకన్లు బహిరంగ ప్రదేశానికి వెళ్లండి. భవనాల లోపల GPS బలహీనంగా ఉండవచ్చు.",
        "I can't hear voice guidance": "వాయిస్ గైడెన్స్ వినిపించడం లేదు",
        "Check that 🔊 on the navigation card isn't muted, turn up the phone volume and switch off silent mode. Tap the page once before starting.": "నావిగేషన్ కార్డ్‌పై 🔊 మ్యూట్ కాలేదని చూడండి, ఫోన్ వాల్యూమ్ పెంచి సైలెంట్ మోడ్ ఆపండి. మొదలుపెట్టే ముందు పేజీని ఒకసారి నొక్కండి.",
        "The compass arrow doesn't move": "దిక్సూచి బాణం కదలడం లేదు",
        "On iPhone, allow motion access when asked. Move your phone in a figure-8 to calibrate it. The arrow also updates once you start walking.": "iPhone లో అడిగినప్పుడు మోషన్ అనుమతి ఇవ్వండి. ఫోన్‌ని 8 ఆకారంలో తిప్పి కాలిబ్రేట్ చేయండి. మీరు నడవడం మొదలుపెట్టాక కూడా బాణం మారుతుంది.",
        "The map is blank or slow": "మ్యాప్ ఖాళీగా లేదా నెమ్మదిగా ఉంది",
        "The map needs internet. If an offline banner appears, reconnect, then pull down on the page to refresh.": "మ్యాప్‌కి ఇంటర్నెట్ అవసరం. ఆఫ్‌లైన్ బ్యానర్ కనిపిస్తే, మళ్లీ కనెక్ట్ అయి పేజీని కిందకి లాగి రిఫ్రెష్ చేయండి.",
        "It says I must be inside campus": "క్యాంపస్ లోపల ఉండాలని చెబుతోంది",
        "Navigation, What's Near Me and Quick Facilities work only after GPS confirms you are inside SRKR. Wait for a better signal, then try again.": "మీరు SRKR లోపల ఉన్నారని GPS నిర్ధారించాకే దారి, నా దగ్గర ఏమున్నాయి, త్వరిత సౌకర్యాలు పనిచేస్తాయి. మంచి సిగ్నల్ కోసం ఆగి మళ్లీ ప్రయత్నించండి.",
        "I found wrong information": "తప్పు సమాచారం కనిపించింది",
        "Open Tools → Help Improve SRKR Go and report it. Include the location so it can be fixed.": "టూల్స్ → SRKR Go మెరుగుపరచడంలో సహాయం తెరిచి తెలియజేయండి. సరిచేయడానికి స్థానం కూడా చెప్పండి.",
        "A faculty member shows \"Map location pending\"": "అధ్యాపకుల వద్ద \"Map location pending\" కనిపిస్తోంది",
        "Got it": "సరే", "Try it": "ప్రయత్నించండి",

        /* developer card */
        "SRKR GO • DEVELOPER": "SRKR GO • డెవలపర్", "Let's Connect": "కలుద్దాం",
        "Ideas, bugs or just a hi. DMs are open.": "ఐడియాలు, బగ్‌లు లేదా ఒక హాయ్. DMలు ఓపెన్.",
        "Follow my updates": "నా అప్‌డేట్లు ఫాలో అవ్వండి", "Connect professionally": "ప్రొఫెషనల్‌గా కనెక్ట్ అవ్వండి",
        "Thanks for exploring SRKR Go!": "SRKR Go చూసినందుకు ధన్యవాదాలు!",

        /* near me and block info extras */
        "Getting your location...": "మీ స్థానం తెలుసుకుంటున్నాం...",
        "📍 Waiting for GPS confirmation inside SRKR campus...": "📍 SRKR క్యాంపస్ లోపల GPS నిర్ధారణ కోసం వేచి ఉన్నాం...",
        "📍 Nearby places are available only inside SRKR campus.": "📍 దగ్గరలోని ప్రదేశాలు SRKR క్యాంపస్ లోపల మాత్రమే చూపిస్తాం.",
        "Campus location data is unavailable right now.": "క్యాంపస్ స్థాన డేటా ప్రస్తుతం అందుబాటులో లేదు.",
        "No room entries listed": "రూమ్‌లు ఏవీ లేవు",
        "Start navigation to this block using the existing SRKR Go route engine.": "SRKR Go దారి వ్యవస్థతో ఈ బ్లాక్‌కి దారి మొదలుపెట్టండి.",
        "← All Blocks": "← అన్ని బ్లాకులు", "← Back to Explore": "← క్యాంపస్ చూడండి కి వెనక్కి",
        "🛠️ Common Facilities": "🛠️ సాధారణ సౌకర్యాలు", "🧭 Start Navigation": "🧭 దారి మొదలుపెట్టండి",
        "Ground Floor": "గ్రౌండ్ ఫ్లోర్", "First Floor": "మొదటి అంతస్తు", "Second Floor": "రెండో అంతస్తు",
        "Third Floor": "మూడో అంతస్తు", "Fourth Floor": "నాలుగో అంతస్తు", "Fifth Floor": "ఐదో అంతస్తు", "Top Floor": "పై అంతస్తు",

        /* manual steps that hold a bold word in the middle (matched on the whole element) */
        "<strong>Get your location.</strong> Tap <b>Use My Location</b>. If your browser asks for location permission, allow it so SRKR Go can use your current position.":
            "<strong>మీ స్థానం తెలుసుకోండి.</strong> <b>నా లొకేషన్ వాడండి</b> నొక్కండి. బ్రౌజర్ లొకేషన్ అనుమతి అడిగితే, SRKR Go మీ ప్రస్తుత స్థానం వాడేలా అనుమతి ఇవ్వండి.",
        "<strong>Start the route.</strong> Tap <b>Find My Route</b> to request directions to the selected destination.":
            "<strong>దారి మొదలుపెట్టండి.</strong> ఎంచుకున్న గమ్యానికి దారి కోసం <b>నా దారి చూపించు</b> నొక్కండి.",
        "Open the <b>Tools</b> tab at the bottom of the screen.": "స్క్రీన్ కింద ఉన్న <b>టూల్స్</b> ట్యాబ్ తెరవండి."
    };
    Object.keys(CAT_TE).forEach(function (k) {
        TE_PANELS[k] = CAT_TE[k];
        if (CAT_ICON[k]) TE_PANELS[CAT_ICON[k] + " " + k] = CAT_ICON[k] + " " + CAT_TE[k];
    });
    Object.keys(TE_PANELS).forEach(function (k) {
        if (!Object.prototype.hasOwnProperty.call(TE, k)) TE[k] = TE_PANELS[k];
    });

    /* Patterns for texts with numbers or names in them */
    var PATTERNS = [
        [/^(\d+) results?$/, "$1 ఫలితాలు"],
        [/^Navigate to (.+)$/, "$1 కు దారి"],
        [/^~(\d+) m away$/, "~$1 మీ. దూరం"],
        [/^· checked (.+)$/, "· $1 లో సరిచూశాం"],
        [/^1 destination$/, "1 గమ్యం"],
        [/^(\d+) destinations$/, "$1 గమ్యాలు"],
        [/^(\d+) floors? · (\d+) facilit(?:y|ies)$/, "$1 అంతస్తులు · $2 సౌకర్యాలు"],
        [/^(\d+) m away · (.+)$/, function (m, n, cat) { return n + " మీ. దూరం · " + (CAT_TE[cat] || cat); }],
        [/^(?:(?:Ground|First|Second|Third|Fourth|Fifth|Top) Floor)(?:, (?:Ground|First|Second|Third|Fourth|Fifth|Top) Floor)+$/, function (m) {
            return m.split(", ").map(function (f) { return TE[f] || f; }).join(", ");
        }],
        [/^(\d+) floors? in the campus directory\.$/, "క్యాంపస్ డైరెక్టరీలో $1 అంతస్తులు."],
        [/^(\d+) room entr(?:y|ies)$/, "$1 రూమ్‌లు"],
        [/^(\d+) approved photo\(s\)$/, "$1 ఆమోదించిన ఫోటోలు"],
        [/^(\d+) photo\(s\) waiting for review\.$/, "$1 ఫోటోలు పరిశీలన కోసం వేచి ఉన్నాయి."],
        [/^(\d+) (second|minute|hour|day|week|month)s ago$/, function (m, n, u) {
            return n + " " + { second: "సెకన్ల", minute: "నిమిషాల", hour: "గంటల", day: "రోజుల", week: "వారాల", month: "నెలల" }[u] + " క్రితం";
        }],
        [/^Published (.+)$/, "ప్రచురించింది $1"],
        [/^Expires (.+)$/, "గడువు $1"]
    ];

    var ATTR_TE = {
        "Ask anything about SRKR…": "SRKR గురించి ఏదైనా అడగండి…", "Your question": "మీ ప్రశ్న", "Send": "పంపండి",
        "Search: library, bus, washroom…": "వెతకండి: లైబ్రరీ, బస్, వాష్‌రూమ్…",
        "Search buildings, classes, facilities...": "భవనాలు, తరగతులు, సౌకర్యాలు వెతకండి...",
        "Search buildings, classes, faculty, facilities...": "భవనాలు, తరగతులు, అధ్యాపకులు, సౌకర్యాలు వెతకండి...",
        "Search tools": "టూల్స్ వెతకండి",
        "Choose a destination": "గమ్యం ఎంచుకోండి",
        "Close": "మూసివేయండి", "Close Faculty Finder": "అధ్యాపకుల శోధన మూసివేయండి", "Close Feedback": "అభిప్రాయం మూసివేయండి",
        "Close Host Reply": "హోస్ట్ జవాబు మూసివేయండి", "Close Quick Facilities": "త్వరిత సౌకర్యాలు మూసివేయండి",
        "Close user manual": "వాడుక గైడ్ మూసివేయండి", "Close facility details": "సౌకర్యం వివరాలు మూసివేయండి",
        "Delete Feedback": "అభిప్రాయం తొలగించండి", "Faculty Finder": "అధ్యాపకుల శోధన", "Host Reply": "హోస్ట్ జవాబు",
        "Refresh feedback": "అభిప్రాయాలు రిఫ్రెష్", "Live feed": "లైవ్ ఫీడ్", "SRKR Go Feedback": "SRKR Go అభిప్రాయం", "Search classroom": "తరగతి గది వెతకండి",
        "Search the user manual": "వాడుక గైడ్‌లో వెతకండి", "User manual sections": "వాడుక గైడ్ విభాగాలు",
        "Host password": "హోస్ట్ పాస్‌వర్డ్", "Search faculty name...": "అధ్యాపకుల పేరు వెతకండి...",
        "Search room, classroom or lab...": "రూమ్, తరగతి గది లేదా ల్యాబ్ వెతకండి...",
        "Search the manual… (try water, offline, voice)": "గైడ్‌లో వెతకండి… (water, offline, voice ప్రయత్నించండి)",
        "Tell us what you noticed...": "మీరు గమనించింది చెప్పండి...", "Write the announcement...": "ప్రకటన రాయండి...",
        "Write your response...": "మీ జవాబు రాయండి...", "Example: Civil Block": "ఉదా: Civil Block",
        "Example: Library": "ఉదా: Library", "Example: Library closing early": "ఉదా: Library త్వరగా మూస్తున్నారు"
    };

    /* Only these parts of the page are translated */
    var ROOTS = [
        ".srkr-tabbar", "#srkrToolsView", ".ci-sheet", ".srkr-ask",
        ".navigator-card > h2", "#destinationSearch", ".srkr-ask-link", "#destination > option[value='']",
        ".action-buttons", "#locationInfo .info-section-title",
        "#locationInfo .srkr-destination-navigation", "#locationInfo .srkr-share-place",
        "#locationInfo .srkr-smart-recommendations-title", "#locationInfo .srkr-smart-recommendation-distance",
        ".srkr-dash-actions", ".srkr-dash-stat small", ".srkr-dash-hello p", ".srkr-foot-col", ".srkr-foot-install",
        /* panels */
        ".srkr-feature-panel", ".srkr-feedback-overlay", ".srkr-host-reply-overlay", ".faculty-overlay",
        ".quick-facilities-panel", ".srkr-manual-overlay", ".developer-social-overlay",
        "#locationInfo .quick-facility-route-card", "#locationInfo .location-category"
    ].join(",");

    /* User-written text (feedback, replies, alert bodies, photo captions) and place names in lists are never translated */
    var SKIP = "script,style,.srkr-walk-time,[data-no-te],.srkr-feature-list-name";

    var lang = "en";
    try { lang = localStorage.getItem(KEY) === "te" ? "te" : "en"; } catch (e) { /* private mode */ }

    var changed = [];   /* [node, kind, original] so English can be restored */

    function norm(s) {
        return String(s).replace(/ /g, " ").replace(/\s+/g, " ").trim();
    }

    function lookup(text) {
        var key = norm(text);
        if (!key) return null;
        if (Object.prototype.hasOwnProperty.call(TE, key)) return TE[key];
        for (var i = 0; i < PATTERNS.length; i++) {
            if (PATTERNS[i][0].test(key)) return key.replace(PATTERNS[i][0], PATTERNS[i][1]);
        }
        return null;
    }

    function translateElementHTML(el) {
        if (el.__srkrTe) return true;
        if (el.closest(SKIP)) return false;
        var key = norm(el.innerHTML.replace(/&amp;/g, "&"));
        if (key.indexOf("<") === -1 || !Object.prototype.hasOwnProperty.call(TE, key)) return false;
        changed.push([el, "html", el.innerHTML]);
        el.__srkrEnHTML = el.innerHTML;
        el.innerHTML = TE[key];
        el.__srkrTe = true;
        return true;
    }

    function translateRoot(root) {
        root.querySelectorAll("li, p, .ci-p").forEach(translateElementHTML);
        if (root.matches && root.matches("p")) translateElementHTML(root);

        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var node;
        var list = [];
        while ((node = walker.nextNode())) list.push(node);
        list.forEach(function (n) {
            if (n.__srkrTe || (n.parentElement && n.parentElement.closest(SKIP))) return;
            var te = lookup(n.nodeValue);
            if (te === null) return;
            var lead = n.nodeValue.match(/^\s*/)[0];
            var trail = n.nodeValue.match(/\s*$/)[0];
            changed.push([n, "text", n.nodeValue]);
            n.__srkrEn = n.nodeValue;
            n.nodeValue = lead + te + trail;
            n.__srkrTe = true;
        });

        var els = [root].concat(Array.prototype.slice.call(root.querySelectorAll("[placeholder],[aria-label]")));
        els.forEach(function (el) {
            ["placeholder", "aria-label"].forEach(function (attr) {
                var v = el.getAttribute && el.getAttribute(attr);
                if (!v || el["__srkrTe_" + attr]) return;
                var te = Object.prototype.hasOwnProperty.call(ATTR_TE, v) ? ATTR_TE[v] : lookup(v);
                if (!te) return;
                changed.push([el, attr, v]);
                el.setAttribute(attr, te);
                el["__srkrTe_" + attr] = true;
            });
        });
    }

    function englishText(el) {
        if (el.nodeType === 3) return el.__srkrTe && el.__srkrEn ? el.__srkrEn : el.nodeValue;
        if (el.__srkrEnHTML && el.__srkrTe) {
            var box = document.createElement("div");
            box.innerHTML = el.__srkrEnHTML;
            return box.textContent;
        }
        var out = "";
        for (var c = el.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 || c.nodeType === 3) out += englishText(c);
        }
        return out;
    }

    function apply() {
        if (lang !== "te") return;
        document.querySelectorAll(ROOTS).forEach(translateRoot);
    }

    function restore() {
        for (var i = changed.length - 1; i >= 0; i--) {
            var c = changed[i];
            var target = c[0];
            if (c[1] === "text") { target.nodeValue = c[2]; target.__srkrTe = false; }
            else if (c[1] === "html") { target.innerHTML = c[2]; target.__srkrTe = false; }
            else { target.setAttribute(c[1], c[2]); target["__srkrTe_" + c[1]] = false; }
        }
        changed = [];
    }

    function prune() {
        if (changed.length > 600) changed = changed.filter(function (c) { return c[0].isConnected; });
    }

    var fontLoaded = false;
    function loadFont() {
        if (fontLoaded) return;
        fontLoaded = true;
        var l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&display=swap";
        document.head.appendChild(l);
    }

    function updateSwitch() {
        document.querySelectorAll(".srkr-lang-switch button").forEach(function (b) {
            b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
        });
    }

    function set(next) {
        next = next === "te" ? "te" : "en";
        if (next === lang) return;
        lang = next;
        try { localStorage.setItem(KEY, lang); } catch (e) { /* ignore */ }
        document.documentElement.lang = lang;
        if (lang === "te") { loadFont(); apply(); } else { restore(); }
        updateSwitch();
        /* Let re-rendered parts (Tools list, share text) pick up the language */
        document.dispatchEvent(new CustomEvent("srkr:lang", { detail: { lang: lang } }));
    }

    function addSwitch() {
        var top = document.querySelector("#srkrToolsView .srkr-tools-top");
        if (!top || top.querySelector(".srkr-lang-switch")) return;
        var box = document.createElement("div");
        box.className = "srkr-lang-switch";
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", "Language / భాష");
        box.innerHTML =
            '<button type="button" data-lang="en" lang="en">EN</button>' +
            '<button type="button" data-lang="te" lang="te">తెలుగు</button>';
        box.addEventListener("click", function (e) {
            var b = e.target.closest("[data-lang]");
            if (b) set(b.dataset.lang);
        });
        var eyebrow = top.querySelector(".srkr-tools-eyebrow");
        var row = document.createElement("div");
        row.className = "srkr-tools-eyebrow-row";
        if (eyebrow) {
            eyebrow.parentNode.insertBefore(row, eyebrow);
            row.appendChild(eyebrow);
        } else {
            top.insertBefore(row, top.firstChild);
        }
        row.appendChild(box);
        updateSwitch();
    }

    var queued = false;
    function schedule() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
            queued = false;
            addSwitch();
            if (lang === "te") { apply(); prune(); }
        });
    }

    function init() {
        if (lang === "te") { document.documentElement.lang = "te"; loadFont(); }
        new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: false });
        schedule();
    }

    window.SRKRi18n = {
        lang: function () { return lang; },
        set: set,
        t: function (key, fallback) { return lang === "te" && KEYED[key] ? KEYED[key] : fallback; },
        /* Telugu for an English text (used by the Tools search so Telugu words match) */
        tr: function (text) { return TE[norm(text)] || ""; },
        /* The English text of an element, even while it shows Telugu (used by searches) */
        englishText: englishText
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
