/* =========================================================
   SRKR Go — Telugu language switch (English ⇄ తెలుగు)
   ---------------------------------------------------------
   Translates the main screens: tab bar, Tools tab, the
   "Where do you want to go?" card and the Campus info sheets.
   Place names, faculty names and phone numbers stay as they are.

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
        "Your campus, live. Search a place, find a teacher or catch what is happening today.":
            "మీ క్యాంపస్, లైవ్‌గా. ప్రదేశం వెతకండి, టీచర్‌ను కనుగొనండి, ఈ రోజు ఏం జరుగుతోందో చూడండి.",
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

    /* Patterns for texts with numbers or names in them */
    var PATTERNS = [
        [/^(\d+) results?$/, "$1 ఫలితాలు"],
        [/^Navigate to (.+)$/, "$1 కు దారి"],
        [/^~(\d+) m away$/, "~$1 మీ. దూరం"],
        [/^· checked (.+)$/, "· $1 లో సరిచూశాం"]
    ];

    var ATTR_TE = {
        "Search: library, bus, washroom…": "వెతకండి: లైబ్రరీ, బస్, వాష్‌రూమ్…",
        "Search buildings, classes, facilities...": "భవనాలు, తరగతులు, సౌకర్యాలు వెతకండి...",
        "Search buildings, classes, faculty, facilities...": "భవనాలు, తరగతులు, అధ్యాపకులు, సౌకర్యాలు వెతకండి...",
        "Search tools": "టూల్స్ వెతకండి",
        "Choose a destination": "గమ్యం ఎంచుకోండి"
    };

    /* Only these parts of the page are translated */
    var ROOTS = [
        ".srkr-tabbar", "#srkrToolsView", ".ci-sheet",
        ".navigator-card > h2", "#destinationSearch", "#destination > option[value='']",
        ".action-buttons", "#locationInfo .info-section-title",
        "#locationInfo .srkr-destination-navigation", "#locationInfo .srkr-share-place",
        "#locationInfo .srkr-smart-recommendations-title", "#locationInfo .srkr-smart-recommendation-distance",
        ".srkr-dash-actions", ".srkr-dash-stat small", ".srkr-dash-hello p", ".srkr-foot-col", ".srkr-foot-install"
    ].join(",");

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
        var key = norm(el.innerHTML.replace(/&amp;/g, "&"));
        if (key.indexOf("<") === -1 || !Object.prototype.hasOwnProperty.call(TE, key)) return false;
        changed.push([el, "html", el.innerHTML]);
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
            if (n.__srkrTe || (n.parentElement && n.parentElement.closest("script,style,.srkr-walk-time"))) return;
            var te = lookup(n.nodeValue);
            if (te === null) return;
            var lead = n.nodeValue.match(/^\s*/)[0];
            var trail = n.nodeValue.match(/\s*$/)[0];
            changed.push([n, "text", n.nodeValue]);
            n.nodeValue = lead + te + trail;
            n.__srkrTe = true;
        });

        var els = [root].concat(Array.prototype.slice.call(root.querySelectorAll("[placeholder],[aria-label]")));
        els.forEach(function (el) {
            ["placeholder", "aria-label"].forEach(function (attr) {
                var v = el.getAttribute && el.getAttribute(attr);
                if (!v || el["__srkrTe_" + attr] || !ATTR_TE[v]) return;
                changed.push([el, attr, v]);
                el.setAttribute(attr, ATTR_TE[v]);
                el["__srkrTe_" + attr] = true;
            });
        });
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
        tr: function (text) { return TE[norm(text)] || ""; }
    };

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
