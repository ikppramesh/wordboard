// Content for the AI Knowledge Center page and the website helper (kept in one place).

export const BUILD_STEPS = [
  ["📝", "Content", "366 English words, each with IPA, easy spelling, Telugu meaning, Telugu-script pronunciation, synonyms, antonyms, sentences and a memory trick (data/words.json)."],
  ["⚛️", "Website", "Next.js 16 and React 19 with TypeScript. Pages are rendered on the server, so each day’s word is always current."],
  ["🗄️", "Data", "Neon Postgres on Vercel through @neondatabase/serverless. On a computer, the same app runs from local JSON files."],
  ["🚀", "Hosting", "The code lives on GitHub. Every push to the main branch is deployed automatically by Vercel."],
  ["🔊", "Voice", "The browser’s speech engine (Web Speech API) reads words aloud and checks “Say it”. In the Android app, Android’s own text-to-speech and speech recogniser are used."],
  ["📱", "Android app", "A Java WebView wrapper (android-app/) built with the Android SDK command-line tools, signed and offered from the website’s download button."],
  ["🖼️", "Flyers", "The word flyer is drawn on a canvas and saved as a PNG for WhatsApp or as a PDF for printing."],
  ["🎨", "Design", "Plain CSS with chalkboard cards and the Fredoka, Nunito and Noto Sans Telugu fonts."],
] as const;

export const FEATURES = [
  ["⏰", "A new word every day", "Appears automatically at 6:00 AM India time, every day. Past days stay in the menu, so absent students can catch up."],
  ["🇮🇳", "Telugu support", "Telugu meaning, pronunciation in Telugu script and an Indian-English voice."],
  ["👩‍🏫", "Two modes", "Teacher-led smart-board view that reveals one step at a time, and student-led self-study."],
  ["🎤", "Say it", "A pronunciation check that listens and marks the word as learned when it is said correctly."],
  ["📝", "Quiz and streaks", "A five-question quiz after each word, with a daily streak."],
  ["🏫", "Class codes", "Students join with a class code. The teacher dashboard shows who learned, missed or scored."],
  ["🧭", "Catch-up and WhatsApp", "Missed days can be opened one by one, and a missed list can be sent to a student on WhatsApp."],
  ["🖨️", "Printables", "A weekly worksheet to print or save as PDF, and PNG or PDF flyers for each word."],
  ["📶", "Works on any phone", "Install it on the home screen, or use the Android app with its own voice."],
  ["🟢", "Three levels", "Every word is Level 1 Easy, Level 2 Medium or Level 3 Higher, and can be filtered in the menu."],
] as const;

export const TEACHER_BENEFITS = [
  ["📚", "Lesson preparation", "Draft example sentences, quiz questions, worksheets and a lesson plan in minutes."],
  ["🎯", "Differentiation", "Adapt one word or passage for Easy, Medium or Higher learners."],
  ["✅", "Quick feedback", "Turn a student’s answer into clear, kind feedback and a next step."],
  ["🗣️", "Language practice", "Role-play conversations, word games and short reading passages at a chosen level."],
  ["♿", "Accessibility", "Read-aloud, simpler wording, and Telugu explanations for first-language support."],
  ["⏳", "Time", "Less paperwork means more time for speaking and listening in class."],
] as const;

export const RESPONSIBLE = [
  "Check every AI output before students see it, especially the Telugu.",
  "Never type student names, photos or other personal details into an AI tool.",
  "The teacher stays in charge: AI suggests, the teacher decides.",
  "Follow each tool’s age rules and your school’s policy. Use school accounts where they are provided.",
  "Say when AI helped make a material, so students learn to use it honestly.",
] as const;

export const TOOLS = [
  ["ChatGPT", "OpenAI", "💬", "Draft practice sentences, quiz questions and a lesson plan from one topic.", "https://chatgpt.com"],
  ["Google Gemini", "Google", "✨", "Explain a grammar point in simple English, or write a reading passage at a set level.", "https://gemini.google.com"],
  ["Claude", "Anthropic", "🧩", "Give detailed, kind feedback on a student’s paragraph and make easier or harder versions of a text.", "https://claude.ai"],
  ["Microsoft Copilot", "Microsoft", "🪟", "Turn a topic into a slide deck or a marking rubric inside Word and PowerPoint.", "https://copilot.microsoft.com"],
  ["Perplexity", "Perplexity AI", "🔎", "Find current facts with sources for a science or social studies project.", "https://www.perplexity.ai"],
  ["NotebookLM", "Google", "📓", "Upload your own notes and get a summary, study guide or quiz from only those sources.", "https://notebooklm.google.com"],
  ["Canva Magic Studio", "Canva", "🎨", "Make posters, flashcards and social-media visuals quickly, then share them with students.", "https://www.canva.com"],
  ["Khanmigo", "Khan Academy", "🌱", "A tutor that guides students with hints and questions instead of giving answers.", "https://www.khanmigo.ai"],
  ["DIKSHA", "Government of India", "🇮🇳", "Free national learning platform with teacher resources, videos and quizzes in Indian languages.", "https://diksha.gov.in"],
  ["SWAYAM", "Government of India", "🎓", "Free online courses for teacher training and professional development.", "https://swayam.gov.in"],
] as const;


// ---- Plain-language sections: the idea, how AI built it, AI tools used, charts ----

export const CONCEPT = [
  ["🎯", "What is it?", "A free website that teaches children one new English word every day, explained in Telugu."],
  ["📅", "Every day", "A new word comes on its own every day. Old words stay, so a child who missed school can still learn them."],
  ["🔊", "Hear and say", "Press a button to hear the word in an Indian accent. Say it back, and the site tells you if you got it right."],
  ["👩‍🏫", "In class or at home", "Teachers can show it on the classroom screen. Children can also learn alone on a phone."],
  ["📝", "Small quiz", "After each word, five easy questions check what the child remembers."],
  ["💸", "Free and easy", "No fee, no sign-up. Open it on any phone or computer, or install the Android app."],
] as const;

export const AI_JOURNEY = [
  ["🎙️", "We spoke the idea", "We explained the idea in a voice message, in Telugu and English. AI listened to it and wrote down a clear plan."],
  ["📚", "AI prepared the words", "AI wrote 366 words, each with its Telugu meaning, how to say it, similar and opposite words, and example sentences. We checked them."],
  ["💻", "AI built the website", "We told the AI what we wanted in simple words. It made the pages, buttons and quiz by itself, like a helper who knows how to make websites."],
  ["👀", "AI tested it", "AI opened the site on a computer, tablet and phone sizes, looked for mistakes and fixed them."],
  ["🎨", "We gave feedback", "We said things like “make it look nicer on mobile” or “add our logo”. AI made each change in minutes."],
  ["🌐", "It went online", "AI put the website on the internet, so anyone can open it with a link."],
  ["📱", "AI made the Android app", "AI also made a phone app and a download button on the website."],
  ["🛡️", "AI keeps it safe", "AI helpers keep checking the site for safety, speed and small problems, and fix them. We approve every change."],
] as const;

export const AI_TOOLS_USED = [
  ["🧠", "Claude (by Anthropic)", "The main helper. It planned, wrote the words, built the website and the app, and tested everything."],
  ["🤖", "OpenClaw helpers", "Our own AI assistants that make small fixes we ask for, and check safety and Google search ranking."],
  ["🔊", "Google voice", "The voice that reads words aloud in an Indian accent, and listens when a child says the word."],
  ["💬", "Website chat helper", "A small chat box on the site that answers visitors’ questions."],
] as const;

/** Changes made to the site, by which AI helper made them (project history, Dec 2026). */
export const CHANGES_BY_TOOL = [
  ["OpenClaw helpers", 33],
  ["Claude", 15],
] as const;
