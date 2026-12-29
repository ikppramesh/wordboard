// "The Neti Bala Siksha Book": a thesis-style record of how this website was planned and built,
// and what every page and element does. Shown as a page-turning book in the Control Center,
// and printable / savable as a PDF. Plain data: edit the text here to update the book.

export type Block =
  | { p: string }
  | { h: string }
  | { list: string[] }
  | { steps: string[] }
  | { table: { head: string[]; rows: string[][] } }
  | { note: string };

export type BookPage = { chapter: string; title: string; te?: string; blocks: Block[]; cover?: boolean };

export const BOOK_TITLE = "Building నేటి బాల శిక్ష | Neti Bala Siksha";
export const BOOK_SUBTITLE = "A complete record of the website: idea, plan, build, and every page explained";
export const BOOK_EDITION = "First edition · December 2026";

export const BOOK: BookPage[] = [
  {
    chapter: "",
    title: BOOK_TITLE,
    cover: true,
    blocks: [{ p: BOOK_SUBTITLE }, { p: "Author: Madhavi Varigonda" }, { p: BOOK_EDITION }],
  },
  {
    chapter: "Front matter",
    title: "Abstract",
    te: "సారాంశం",
    blocks: [
      { p: "Neti Bala Siksha (నేటి బాల శిక్ష) is a free website that teaches children in Telugu-speaking schools one new English word every day. Each word comes with its meaning, its Telugu meaning, how to say it, similar and opposite words, example sentences, a memory trick and a short quiz." },
      { p: "This book records how the website was planned and built from a single voice message, how long it took, which tools were used, and how every page, button and background job works. It is written so that a teacher, a parent or a future developer can understand, use, maintain and extend the website without any other help." },
      { p: "Key result: the first complete, public version was live about one hour after the idea was explained. The full product, with an educational magazine, children's activities, a teacher control center, an Android app and a talking assistant, grew over four days through 60 recorded changes." },
    ],
  },
  {
    chapter: "Front matter",
    title: "Contents",
    te: "విషయ సూచిక",
    blocks: [
      {
        steps: [
          "Introduction: the problem and the idea",
          "Requirements: what was asked for",
          "The plan",
          "Timeline: how long it took",
          "Tools and technology",
          "Architecture: how the parts fit together",
          "Every page of the website, explained",
          "The Word of the Day page, element by element",
          "Voice, pronunciation and Word Buddy",
          "The Control Center and teacher tools",
          "The Android app",
          "Data, the daily change and storage",
          "Security, privacy and search engines",
          "Running and updating the website",
          "Lessons learned and future work",
          "Appendices: files, settings and glossary",
        ],
      },
      { note: "Tip: use the ◀ ▶ buttons, the arrow keys, or swipe on a phone to turn pages. 'Save as PDF' prints the whole book." },
    ],
  },

  /* ---------- 1. Introduction ---------- */
  {
    chapter: "1. Introduction",
    title: "The problem",
    te: "సమస్య",
    blocks: [
      { p: "Many children in Telugu-medium and rural schools learn English mostly from textbooks. They rarely hear words spoken in an accent they can copy, and when a child misses school, the lesson is simply lost." },
      { p: "Teachers want short, daily practice that fits into a class period, works on the classroom screen and on a parent's phone, and needs no login, fee or special device." },
      { h: "Goals" },
      { list: ["One useful English word every day, explained in Telugu.", "Hear the word in a UK-English voice and practise saying it.", "Absent children can catch up on any missed day.", "Works for both teacher-led classes and self-study.", "Free, simple and safe for children."] },
    ],
  },
  {
    chapter: "1. Introduction",
    title: "The idea",
    te: "ఆలోచన",
    blocks: [
      { p: "On 5 December 2026, at about 2:20 PM, the idea was explained in a voice message mixing Telugu and English. The message described a 'Word of the Day' board for students, with a daily refresh and a history menu so that absent students could go back to a particular day." },
      { p: "The voice message was transcribed and turned into a written requirement by an AI coding assistant (Claude Code). Reference ideas, such as Instagram 'word of the day' posts, were studied, but the brief was clear: not a copy, but the best possible tool to teach students." },
      { note: "The whole website was built by describing what was wanted in plain words. The AI wrote the code; people gave the idea, checked the Telugu, and approved every change." },
    ],
  },

  /* ---------- 2. Requirements ---------- */
  {
    chapter: "2. Requirements",
    title: "What was asked for",
    te: "అవసరాలు",
    blocks: [
      { table: { head: ["Area", "Requirement"], rows: [
        ["Daily word", "A new word every day, automatically, with Telugu meaning."],
        ["History", "A left menu of every past day; absent students can open any day."],
        ["Voice", "UK-English pronunciation; a 'Say it' check that marks the day learned."],
        ["Modes", "Teacher-led (reveal step by step) and student-led (self-study)."],
        ["Content", "366 days of words, later at three levels: Easy, Medium, Higher."],
        ["Branding", "Title నేటి బాల శిక్ష | Neti Bala Siksha; author Madhavi Varigonda highlighted."],
        ["Devices", "Phone, tablet and desktop; installable; later an Android app."],
        ["Extras", "Educational magazine, children's activities, teacher control center."],
      ] } },
    ],
  },
  {
    chapter: "2. Requirements",
    title: "Requirements added along the way",
    te: "తర్వాత చేర్చినవి",
    blocks: [
      { list: [
        "A compact header with the logo, email, Instagram, YouTube and Facebook links.",
        "Tabs: English Word of the Day · Children Activities · Educational Magazine.",
        "A visitor count and a website helper chatbot on the home page.",
        "A Control Center: one PIN opens all teacher tools for 12 hours.",
        "Three word levels (L1 Easy, L2 Medium, L3 Higher) for every day.",
        "Daily change time moved from midnight to 6:00 PM, then to 6:00 AM India time.",
        "An AI Knowledge Center explaining how AI built the site.",
        "Word Buddy: a floating talking assistant that teaches the day's words in Telugu and English.",
        "Fireworks when a word is said correctly; a gentle buzz and 'say it again' when not.",
        "This book.",
      ] },
    ],
  },

  /* ---------- 3. Plan ---------- */
  {
    chapter: "3. The plan",
    title: "How the work was planned",
    te: "ప్రణాళిక",
    blocks: [
      { steps: [
        "Understand: transcribe the voice message and write down the requirements.",
        "Research: look at good learning apps and choose the features that teach best.",
        "Build the core: daily word board, history menu, quiz, Listen and Say it.",
        "Content: prepare all 366 words with Telugu meanings and pronunciation.",
        "Publish: put the code on GitHub and the site on Vercel, with a free database.",
        "Polish: mobile layout, branding, logo, header and navigation.",
        "Grow: magazine, activities, Control Center, Android app, analytics.",
        "Protect: security review, privacy, search-engine settings.",
        "Teach: AI Knowledge Center, Word Buddy, and this book.",
      ] },
      { p: "Each step was done as a small, separate change that could be checked on screen before going live. Nothing was built 'all at once'." },
    ],
  },

  /* ---------- 4. Timeline ---------- */
  {
    chapter: "4. Timeline",
    title: "How long it took",
    te: "ఎంత సమయం పట్టింది",
    blocks: [
      { table: { head: ["When", "What happened"], rows: [
        ["5 Dec, 2:20 PM", "Idea recorded as a voice message."],
        ["5 Dec, 2:47 PM", "First working website (word board, history, quiz)."],
        ["5 Dec, 3:00 PM", "All 366 words with Telugu meanings; database connected."],
        ["5 Dec, 3:03 PM", "Live on the internet (Vercel)."],
        ["5 Dec, 3:51 PM", "Android app built and offered for download."],
        ["5 Dec, evening", "Magazine, activities, chatbot, Control Center, levels, loader."],
        ["6 Dec", "Security headers and search-engine (SEO) improvements."],
        ["7 Dec", "AI Knowledge Center; daily change set to 6:00 AM."],
        ["8 Dec", "Word Buddy, fireworks, faster voice, app 1.3, this book."],
      ] } },
      { p: "From idea to live website: about 45 minutes. From idea to the full product: four days, with roughly 15 to 20 hours of active work, recorded as 60 changes (46 on day one, 2 on day two, 3 on day three, 9 on day four)." },
    ],
  },

  /* ---------- 5. Tools ---------- */
  {
    chapter: "5. Tools and technology",
    title: "AI tools used",
    te: "వాడిన AI ఉపకరణాలు",
    blocks: [
      { table: { head: ["Tool", "What it did"], rows: [
        ["Claude Code (Anthropic)", "Planned the site, wrote all the code and the word lists, built the Android app, tested pages with screenshots, published changes."],
        ["AI helper agents", "Applied requested fixes and ran regular checks for security, search engines (SEO) and answer engines (AEO)."],
        ["Speech engines", "The phone or browser's own text-to-speech and speech recognition (UK English, Telugu)."],
      ] } },
      { note: "No paid AI service is needed to run the website. Word Buddy and the helper answer only from the site's own content." },
    ],
  },
  {
    chapter: "5. Tools and technology",
    title: "Technology used",
    te: "సాంకేతికత",
    blocks: [
      { table: { head: ["Part", "Technology", "Why"], rows: [
        ["Website", "Next.js 16, React 19, TypeScript", "Fast pages rendered on the server; one codebase."],
        ["Design", "Plain CSS, Fredoka, Nunito, Patrick Hand, Noto Sans Telugu fonts", "Chalkboard look; clear Telugu."],
        ["Hosting", "Vercel (free plan)", "Every change pushed to GitHub goes live automatically."],
        ["Code storage", "GitHub", "History of every change; backup."],
        ["Database", "Neon Postgres (free)", "Classes, progress, magazine, settings, counts."],
        ["Voice", "Web Speech API; Android TextToSpeech", "Free, works offline on many phones."],
        ["Android app", "Java WebView, Android SDK tools", "A small (87 KB) app that opens the live site."],
      ] } },
    ],
  },

  /* ---------- 6. Architecture ---------- */
  {
    chapter: "6. Architecture",
    title: "How the parts fit together",
    te: "నిర్మాణం",
    blocks: [
      { steps: [
        "A visitor opens the website on a phone, computer or the Android app.",
        "Vercel runs the Next.js server, which works out today's word (India time) and builds the page.",
        "Words come from the word files in the code (data/*.json) or from the database if changed in Manage words.",
        "The browser speaks and listens using the device's own voice; nothing is recorded or sent away.",
        "Learning progress is kept on the device; if the student joined a class, a copy goes to the database for the teacher.",
        "Teacher tools talk to small server functions (API routes) that check the Control Center session first.",
      ] },
      { p: "Because the Android app simply shows the live website, every website update reaches the app at once, without reinstalling." },
    ],
  },

  /* ---------- 7. Pages ---------- */
  {
    chapter: "7. Every page",
    title: "Map of the website",
    te: "వెబ్‌సైట్ పటం",
    blocks: [
      { table: { head: ["Address", "Page", "Who"], rows: [
        ["/", "Home: tiles for all sections", "Everyone"],
        ["/day/today, /day/<date>", "English Word of the Day", "Everyone"],
        ["/catch-up", "Catch up on missed days", "Students"],
        ["/activities", "Children Activities", "Everyone"],
        ["/newsletter", "Educational Magazine", "Everyone"],
        ["/ai-knowledge", "AI Knowledge Center", "Everyone"],
        ["/worksheet", "Weekly worksheet (print)", "Teachers"],
        ["/control-center", "Control Center (PIN)", "Teachers"],
        ["/admin, /admin/news, /admin/activities", "Manage words, magazine, activities", "Teachers"],
        ["/teacher", "Teacher dashboard", "Teachers"],
        ["/admin/analytics", "Analytics (own PIN)", "Owner"],
        ["/control-center/book", "This book", "Teachers"],
      ] } },
    ],
  },
  {
    chapter: "7. Every page",
    title: "Shared parts on every page",
    te: "ప్రతి పేజీలో ఉండేవి",
    blocks: [
      { list: [
        "Site header: the Neti Bala Siksha logo, title in Telugu and English, 'by Madhavi Varigonda', visitor count, and buttons for AI Knowledge, email, Instagram, YouTube, Facebook and the Android app download.",
        "Back and Home buttons: on every page except the home page, so no one gets lost.",
        "Page loader: a short chalkboard animation of Telugu and English letters while a page opens.",
        "Footer credit: 'Website developed by Madhavi Varigonda'.",
        "Installable: phones can 'Add to Home screen'; the site has its own నే icon.",
      ] },
    ],
  },
  {
    chapter: "7. Every page",
    title: "Home page",
    te: "ముఖ పేజీ",
    blocks: [
      { list: [
        "English Word of the Day tile: today's word and an 'Open today's word' button.",
        "Children Activities tile: the latest activity and a link to all activities.",
        "Educational Magazine tile: opens the magazine.",
        "AI Knowledge Center banner.",
        "Contact number and social links.",
        "'Ask Neti' helper: a chat box that answers questions about the site only (words, activities, how to use it). It refuses unsafe or off-topic questions.",
      ] },
      { p: "Every tile shows the English title on top and the Telugu title below, so both languages are always visible." },
    ],
  },
  {
    chapter: "7. Every page",
    title: "Catch-up, Activities, Magazine",
    te: "ఇతర పేజీలు",
    blocks: [
      { h: "Catch up on missed days" },
      { p: "Lists every day the student has not marked as learned, oldest first, so an absent child can work through them one by one." },
      { h: "Children Activities" },
      { p: "Cards for classroom and children's activities, each linking to an Instagram reel, YouTube video or other page. Added by the teacher in the Control Center." },
      { h: "Educational Magazine (విద్యా వికాస పత్రిక)" },
      { p: "A newspaper-style page with a masthead, a lead story and smaller stories, built from the public Instagram profile and teacher updates. Stories can be printed." },
    ],
  },
  {
    chapter: "7. Every page",
    title: "AI Knowledge Center and Worksheet",
    te: "AI నాలెడ్జ్ సెంటర్",
    blocks: [
      { h: "AI Knowledge Center" },
      { p: "Explains in simple words: the idea of the site, the AI tools used, how AI built it step by step, charts of what is inside (words, Telugu meanings, sentences) and changes made by each AI helper, how AI helps teachers, responsible use, and a list of useful AI tools for educators." },
      { h: "Weekly worksheet" },
      { p: "A printable page for the last seven words with four exercises: A. match the word with its meaning, B. fill in the blanks, C. write a synonym and an antonym, D. write the Telugu meaning. Use Print, or Save as PDF." },
    ],
  },

  /* ---------- 8. Word of the Day ---------- */
  {
    chapter: "8. Word of the Day",
    title: "The page, top to bottom",
    te: "నేటి పదం పేజీ",
    blocks: [
      { steps: [
        "Quick links: Join your class, Magazine, Activities, AI Knowledge Center, Catch up.",
        "Day strip: the date, 'Day N of 366', learned status, and the Teacher-led / Student-led switch.",
        "Level tabs: L1 Easy (green), L2 Medium (yellow), L3 Higher (pink).",
        "The chalkboard: the word card (next page).",
        "Student actions: Take the quiz, I learned this word, Download card (PNG), Download PDF, Share on WhatsApp, Next missed day.",
        "Previous / Next day buttons; on phones, swipe the board left or right.",
        "Phone bottom bar: Prev, Listen, Quiz, Learned, Next.",
        "Left menu (history): every day so far with ✓ learned, ✗ missed, ● today; search; date picker; level filter; streak, learned and missed counts.",
        "Word Buddy: the floating talking orb.",
      ] },
    ],
  },
  {
    chapter: "8. Word of the Day",
    title: "The chalkboard word card",
    te: "పద కార్డు",
    blocks: [
      { table: { head: ["Row", "What it shows"], rows: [
        ["Word", "The word in big letters, with 🔊 Listen (India), 🐢 Slow, US, UK, 🎤 Say it."],
        ["Pronunciation", "IPA symbols, easy spelling with the loud part in capitals, and Telugu script."],
        ["Part of speech", "Noun, verb, adjective…"],
        ["Meaning", "Simple English meaning and the Telugu meaning."],
        ["Synonyms / Antonyms", "Tap to hear, or open that word's own day if it is in the course."],
        ["Sentences", "Two example sentences, each with a 🔊 button."],
        ["Memory trick", "A short tip to remember the word."],
      ] } },
      { p: "In Teacher-led mode the rows appear one at a time (Space or → reveals the next), and the 📺 Classroom panel view fills an interactive flat panel or smart board at any size, with big touch buttons and no scrolling." },
    ],
  },
  {
    chapter: "8. Word of the Day",
    title: "Quiz, progress and streaks",
    te: "క్విజ్, పురోగతి",
    blocks: [
      { list: [
        "Quiz: five questions per word: meaning, fill in the blank, synonym, antonym, and 'listen and choose'. The questions stay the same for a day.",
        "Learned: by saying the word correctly, or tapping 'I learned this word'. Saved per day and per level.",
        "Streak: how many days in a row the student has learned.",
        "Progress is kept in the browser on that device. If the student joined a class with a class code, progress also goes to the teacher dashboard.",
      ] },
    ],
  },

  /* ---------- 9. Voice ---------- */
  {
    chapter: "9. Voice and Word Buddy",
    title: "Listen and Say it",
    te: "వినండి, చెప్పండి",
    blocks: [
      { p: "Listen uses the device's own voice and prefers a UK-English voice stored on the device (for example Libby, Daniel or Google UK English), because stored voices start instantly." },
      { p: "Say it listens in Indian English and is lenient: it accepts common Indian sound swaps such as v/w and z/j and small differences, so children are not marked wrong for their accent." },
      { h: "Feedback" },
      { list: ["Correct: fireworks and confetti over the page, a green glow, a happy buzz and praise such as 'Excellent! Chala bagundi!'.", "Not yet: a gentle buzz, a small shake of the board, an orange glow, and a kind 'Almost! Parvaledu, once more cheppu.'"] },
      { note: "Vibration works on Android phones; iPhones do not allow websites to vibrate. Devices set to 'reduce motion' get only the glow and the voice." },
    ],
  },
  {
    chapter: "9. Voice and Word Buddy",
    title: "Word Buddy (పద మిత్రుడు)",
    te: "పద మిత్రుడు",
    blocks: [
      { p: "A glowing, floating orb with eyes in the corner of the Word of the Day page. It bobs, blinks, pulses while talking and glows while listening." },
      { list: [
        "▶ Read the whole word: teaches the card like an Indian teacher, mixing Telugu and English: word, spelling, how to say it, meaning, Telugu meaning, similar and opposite words, sentences, memory trick, then 'now you say it'.",
        "✍️ More examples: sentences for all three levels of the day.",
        "🎤 Ask me / type / quick chips: meaning, Telugu, spelling, first letter, vowels, syllables, plural and verb forms, rhyming words, sentences, quiz me, level, day.",
        "Anything not about the day's words gets: 'Please ask only about today's word'.",
      ] },
      { p: "Word Buddy needs no AI service. Its facts for all 1,098 words (366 days × 3 levels) are stored in data/word-buddy.json and refreshed with node scripts/buddy-facts.ts." },
    ],
  },

  /* ---------- 10. Control Center ---------- */
  {
    chapter: "10. Control Center",
    title: "Teacher tools",
    te: "నియంత్రణ కేంద్రం",
    blocks: [
      { p: "The Control Center asks for the teacher PIN once; a signed session then keeps every tool open for 12 hours. 🔒 Lock / Logout closes it." },
      { table: { head: ["Tool", "What it does"], rows: [
        ["📘 Manage words", "Add, edit and reorder upcoming words per level. Past (published) days are locked."],
        ["🎨 Children Activities", "Add activity links from Instagram, YouTube or other pages."],
        ["📰 Educational Magazine", "Add, edit, hide stories, reels and events."],
        ["👩‍🏫 Teacher dashboard", "Create and delete classes, share class codes, see who learned or missed each day and quiz scores, send missed days on WhatsApp."],
        ["🖨️ Weekly worksheet", "Print the last seven words."],
        ["📊 Analytics", "Visitors, page views, devices, referrers, helper questions (own PIN)."],
        ["📖 The book", "This book: read online or save as PDF."],
      ] } },
    ],
  },

  /* ---------- 11. Android ---------- */
  {
    chapter: "11. The Android app",
    title: "How the app works",
    te: "ఆండ్రాయిడ్ యాప్",
    blocks: [
      { list: [
        "A small app (about 87 KB) that opens the live website full screen, named నేటి బాల శిక్ష with the నే icon.",
        "It gives the website Android's own text-to-speech (UK English and Telugu) and speech recognition.",
        "Version 1.3 reads Word Buddy's lines in order and waits for each to finish; it skips Telugu if the phone has no Telugu voice.",
        "It only opens our own website inside the app; other links open in their own apps.",
        "Because it shows the live site, website updates appear in the app without reinstalling.",
      ] },
      { h: "Installing" },
      { steps: ["Tap 'Android app · Download APK' in the header, or scan the QR poster.", "Open the downloaded file; allow 'Install unknown apps' for the browser.", "Tap Install, then Open."] },
      { note: "Every future version must be signed with the same key (kept privately, outside GitHub). Back it up." },
    ],
  },

  /* ---------- 12. Data ---------- */
  {
    chapter: "12. Data and the daily change",
    title: "Where things are stored",
    te: "డేటా",
    blocks: [
      { table: { head: ["Data", "Where"], rows: [
        ["Words (L1, L2, L3)", "data/words-l1.json, words-l2.json, words.json; edits in the database"],
        ["Word Buddy facts", "data/word-buddy.json"],
        ["Classes, students, progress", "Neon database"],
        ["Magazine stories, activities", "Database (starting from data/*.json)"],
        ["Visitor and page counts", "Database (counts only, no personal data)"],
        ["A student's own progress", "That device's browser storage"],
      ] } },
      { h: "The daily change" },
      { p: "Day 1 was 5 December 2026. A new word appears every day at 6:00 AM India time (00:30 UTC) and stays until 6:00 AM the next day. Pages that are open move to the new word by themselves. Future words are never shown." },
    ],
  },

  /* ---------- 13. Security ---------- */
  {
    chapter: "13. Security and privacy",
    title: "Keeping children and data safe",
    te: "భద్రత",
    blocks: [
      { list: [
        "No login or personal details are needed to learn.",
        "Teacher tools need the PIN; the PIN is never shown on the site. A signed, expiring session cookie is used after it.",
        "Limits on how often the helper and login can be used, to stop spam.",
        "Security headers: content security policy, HTTPS only, no framing by other sites.",
        "Helper questions are not stored; only daily counts. Visitor addresses are scrambled (hashed) and never stored.",
        "Voice is processed by the device; the website does not record audio.",
        "The helper and Word Buddy refuse unsafe, off-topic and 'ignore your rules' questions.",
      ] },
      { note: "Set a strong ADMIN_PIN and SESSION_SECRET in Vercel. Never share them in chats or code." },
    ],
  },
  {
    chapter: "13. Security and privacy",
    title: "Search engines and AI assistants",
    te: "సెర్చ్ ఇంజిన్లు",
    blocks: [
      { list: [
        "sitemap.xml and robots.txt tell search engines which pages to read.",
        "Each page has its own title, description and share preview.",
        "Structured data describes the site, its author and its learning content.",
        "llms.txt gives AI assistants a short, correct summary of the site (answer-engine optimisation).",
      ] },
    ],
  },

  /* ---------- 14. Running ---------- */
  {
    chapter: "14. Running and updating",
    title: "Day-to-day running",
    te: "నిర్వహణ",
    blocks: [
      { table: { head: ["Task", "How"], rows: [
        ["Change or add words", "Control Center → Manage words."],
        ["Add a magazine story or activity", "Control Center → Educational Magazine / Children Activities."],
        ["See classes and progress", "Control Center → Teacher dashboard."],
        ["Change the website code", "Edit in the GitHub repo; Vercel publishes each push in about a minute."],
        ["New Android version", "Raise versionCode, run android-app/build.sh, commit and push."],
        ["Refresh Word Buddy facts", "node scripts/buddy-facts.ts after editing word files."],
        ["Run on a computer", "npm install, then npm run dev, open localhost:3000."],
      ] } },
    ],
  },
  {
    chapter: "14. Running and updating",
    title: "Settings (Vercel environment variables)",
    te: "సెట్టింగ్స్",
    blocks: [
      { table: { head: ["Name", "Meaning"], rows: [
        ["DATABASE_URL", "The Neon database connection (added by Vercel Storage)."],
        ["ADMIN_PIN", "The teacher PIN for the Control Center. Change it from the default."],
        ["SESSION_SECRET", "A long random value that signs the teacher session."],
        ["START_DATE", "Day 1 of the course (default 2026-12-05)."],
      ] } },
      { note: "These live only in Vercel and in a private .env file on the developer's computer. They are never put in GitHub." },
    ],
  },

  /* ---------- 15. Lessons ---------- */
  {
    chapter: "15. Lessons and future work",
    title: "What we learned",
    te: "నేర్చుకున్నవి",
    blocks: [
      { list: [
        "Speaking the idea in your own language is enough to start: AI can turn it into a plan and working code.",
        "Small changes, checked one at a time, are safer than big ones.",
        "Phones differ: voices, vibration and speed must be tested on real devices.",
        "Simple, free building blocks (GitHub, Vercel, a free database, the phone's own voice) can run a real product.",
        "People must stay in charge: check the Telugu, approve changes, protect children's privacy.",
      ] },
      { h: "Future work" },
      { list: ["More Telugu voices and offline support.", "Weekly and monthly revision quizzes.", "Printable certificates for streaks.", "Play Store listing for the Android app.", "More levels and subject vocabularies."] },
    ],
  },

  /* ---------- Appendices ---------- */
  {
    chapter: "Appendices",
    title: "A. Important files",
    te: "ముఖ్యమైన ఫైళ్లు",
    blocks: [
      { table: { head: ["File / folder", "Purpose"], rows: [
        ["app/(site)/…", "One folder per page."],
        ["app/api/…", "Server functions: words, classes, progress, chat, Word Buddy, analytics."],
        ["components/", "Building blocks: Board, DayView, WordBuddy, Sidebar, Quiz, SiteHeader…"],
        ["lib/store.ts", "Reading and saving data (database or files)."],
        ["lib/speech.ts", "Listen, Say it, and the Android voice bridge."],
        ["lib/wordBuddy.ts, lib/buddyFacts.ts", "Word Buddy's answers."],
        ["lib/book.ts", "The text of this book."],
        ["data/", "Word lists, magazine, activities, Word Buddy facts."],
        ["android-app/", "The Android app source and build script."],
      ] } },
    ],
  },
  {
    chapter: "Appendices",
    title: "B. Glossary",
    te: "పదకోశం",
    blocks: [
      { table: { head: ["Word", "Simple meaning"], rows: [
        ["AI", "Software that can understand and write language, code and more."],
        ["API route", "A small server function the page talks to."],
        ["APK", "An Android app file."],
        ["Database", "An online store for information like classes and progress."],
        ["Deploy", "Put a new version of the website online."],
        ["GitHub", "Where the code and its history are kept."],
        ["IPA", "Symbols that show exactly how a word sounds."],
        ["PIN", "A secret number that opens teacher tools."],
        ["SEO / AEO", "Helping search engines / AI assistants find and describe the site."],
        ["Vercel", "The service that runs the website."],
      ] } },
    ],
  },
  {
    chapter: "",
    title: "Thank you · ధన్యవాదాలు",
    cover: true,
    blocks: [
      { p: "నేటి బాల శిక్ష | Neti Bala Siksha" },
      { p: "Learn · Practise · Speak · Shine" },
      { p: "Made with care by Madhavi Varigonda, with the help of AI." },
      { p: "netibalasiksha.vercel.app · netibalasiksha@gmail.com" },
    ],
  },
];
