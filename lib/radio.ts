/** Neti Bala School Radio: programme plan (static) and the shape of uploaded programmes. */
export type RadioItem = { id: string; date: string; title: string; topic: string; speaker: string; language: string; playlist: string; url: string };
export type RadioSuggestion = { id: string; at: string; name: string; text: string };
export const PLAYLISTS = ["Morning", "Afternoon", "Lunch Special", "Moral Stories", "Expert Talks", "Drug Awareness", "Career Guidance", "Student Voices"] as const;

export const SEGMENTS: Record<"morning" | "afternoon" | "lunch", { title: string; length: string; rows: [string, string, string][] }> = {
  morning: { title: "🌅 Morning broadcast", length: "10 minutes · before the first period", rows: [
    ["0:00–0:30", "Welcome & signature tune", "Radio jingle, greeting by the student host"],
    ["0:30–1:30", "Prayer / thought for the day", "A short prayer, a quote or a value"],
    ["1:30–3:00", "News headlines", "School news and 3 simple world / India headlines"],
    ["3:00–6:00", "Theme of the day", "Story, fact or talk linked to the weekly theme"],
    ["6:00–8:00", "Word of the day & quick quiz", "One English word, meaning, one question"],
    ["8:00–10:00", "Pledge & sign-off", "Pledge / reflection question for the day"],
  ] },
  afternoon: { title: "☀️ Afternoon broadcast", length: "10 minutes · after lunch break", rows: [
    ["0:00–0:30", "Re-start jingle", "Greeting and today’s question recap"],
    ["0:30–3:30", "Story or expert talk", "Moral story or a recorded guest"],
    ["3:30–6:00", "Student voices", "Poem, song, joke, mimicry or opinion by students"],
    ["6:00–8:30", "Awareness spot", "Health, safety, drug-free life or environment"],
    ["8:30–10:00", "Shout-outs & close", "Birthday wishes, achievements, tomorrow’s hint"],
  ] },
  lunch: { title: "🍱 Lunch-time special", length: "30 minutes · light and fun", rows: [
    ["0:00–5:00", "Music request", "Devotional, patriotic or children’s songs"],
    ["5:00–12:00", "Story corner", "Panchatantra, Tenali Rama, Akbar–Birbal, moral tales"],
    ["12:00–18:00", "Fun & brain games", "Riddles, antakshari, “guess the word”"],
    ["18:00–24:00", "Know your career", "A person, a profession and how to reach it"],
    ["24:00–30:00", "Listener’s choice & sign-off", "Student requests, thank-yous, tomorrow’s promo"],
  ] },
};

export const WEEK_THEMES: [string, string, string][] = [
  ["Monday", "Mind & Manners", "Values, respect, good habits, moral stories"],
  ["Tuesday", "Tech & Tomorrow", "Science, inventions, careers, AI for kids"],
  ["Wednesday", "Well-being", "Health, yoga, nutrition, drug-free life, mental health"],
  ["Thursday", "Tales & Talents", "Stories, poems, songs, student talent"],
  ["Friday", "Freedom & Facts", "India, history, civic sense, environment, general knowledge"],
  ["Saturday", "Spell & Speak", "English words, spelling bee, public speaking, weekly review"],
];

export const CATEGORIES: [string, string, string][] = [
  ["📖", "Moral stories", "Short stories with a clear lesson"],
  ["🧠", "Knowledge & GK", "Facts, science, history, current affairs"],
  ["🎤", "Expert talks", "Doctors, police, teachers, entrepreneurs, alumni"],
  ["🚭", "Drug awareness", "Say no to drugs, tobacco, bad company"],
  ["🎯", "Career guidance", "Careers after Class 10, exams, skills"],
  ["🗣️", "Student voices", "Poems, speeches, songs, interviews by students"],
  ["🔤", "English corner", "Word of the day, spelling, pronunciation"],
  ["🌳", "Environment & civic sense", "Clean school, water, trees, road safety"],
  ["😄", "Fun & games", "Riddles, jokes, quizzes, antakshari"],
];

/** 30-day topic cycle: [theme, topic, reflection question]. Day 1 starts on the 1st of the month; day 30 repeats for 31. */
export const TOPICS: [string, string, string][] = [
  ["Mind & Manners", "The power of saying “thank you”", "Whom will you thank today, and why?"],
  ["Mind & Manners", "Honesty: the story of the shepherd boy", "When is it hardest to tell the truth?"],
  ["Mind & Manners", "Respecting teachers and elders", "How can you show respect without words?"],
  ["Mind & Manners", "Kindness costs nothing", "What small kind act can you do before evening?"],
  ["Mind & Manners", "Discipline and punctuality", "What one habit will help you be on time?"],
  ["Tech & Tomorrow", "How does a rocket fly? (ISRO for kids)", "If you could build one machine, what would it be?"],
  ["Well-being", "Why we need 8 hours of sleep", "What time will you sleep tonight?"],
  ["Well-being", "Eat a rainbow: healthy food for growing children", "Which colour of food did you eat today?"],
  ["Well-being", "Choose a drug-free life", "Who can you talk to if someone offers you something harmful?"],
  ["Well-being", "Yoga and breathing for a calm mind", "How do you feel after 5 deep breaths?"],
  ["Tales & Talents", "Panchatantra: the crow and the snake", "Is brain better than strength? Why?"],
  ["Tales & Talents", "Tenali Rama and the thieves", "How did clever thinking solve the problem?"],
  ["Tales & Talents", "A poem by a student", "Which line did you like the most?"],
  ["Tales & Talents", "Akbar and Birbal: the best answer", "What would you have answered?"],
  ["Freedom & Facts", "Dr. A. P. J. Abdul Kalam: the people’s president", "What dream will you work on this year?"],
  ["Freedom & Facts", "Save water: every drop counts", "How can you save one bucket of water today?"],
  ["Freedom & Facts", "Road safety: helmets, signals and zebra crossings", "What is the one rule you will tell your family?"],
  ["Freedom & Facts", "Trees: our silent friends", "Which tree will you plant or protect?"],
  ["Freedom & Facts", "Our Constitution and our duties", "Which duty can you follow today?"],
  ["Spell & Speak", "Spell Bee tips: break the word into sounds", "Which word will you spell correctly today?"],
  ["Tech & Tomorrow", "What is AI? A friendly explanation", "How can AI help you learn, not just copy?"],
  ["Tech & Tomorrow", "Stay safe online: don’t share passwords", "What will you never share on the internet?"],
  ["Tech & Tomorrow", "Careers: doctor, engineer, teacher, farmer, pilot", "What would you like to be, and what must you study?"],
  ["Mind & Manners", "Say no to bullying", "How can you help a classmate who feels alone?"],
  ["Well-being", "Say no to tobacco and bad company", "How will you say “no” politely but firmly?"],
  ["Tales & Talents", "A song of unity", "How do we show unity in our class?"],
  ["Freedom & Facts", "Great Indian women: Savitribai Phule, Kalpana Chawla", "Whose life inspires you?"],
  ["Spell & Speak", "Speak with confidence: 3 tips for stage fear", "Will you speak for one minute in class this week?"],
  ["Mind & Manners", "Gratitude to parents and farmers", "What will you do to help at home today?"],
  ["Spell & Speak", "Weekly review: what did we learn this month?", "Which topic stayed with you the most?"],
];

export const SPEAKERS = ["School doctor or health worker (health, drug awareness)", "Police officer (road safety, cyber safety)", "Alumni who now work in different careers", "Local farmer or entrepreneur", "Teachers (subject tips, exam stress)", "Parents with unusual professions", "Counsellor (stress, friendship, growing up)"];

export const SCRIPT_TITLE = "Sample script: “Choose a Drug-Free Life” (3 minutes)";
export const SCRIPT: [string, string][] = [
  ["Host 1", "Good morning, friends! This is Neti Bala School Radio. Listen, learn, laugh and lead!"],
  ["Host 2", "Today we talk about something very important: choosing a drug-free life."],
  ["Host 1", "Drugs, tobacco and alcohol harm our brain, our body and our family. They are never the answer to stress or curiosity."],
  ["Host 2", "Real heroes say no. Sportspersons, scientists and teachers all stay away from drugs so they can reach their dreams."],
  ["Host 1", "If anyone offers you something harmful, say a clear “No”, walk away, and tell a teacher or a parent."],
  ["Host 2", "Our reflection question: who is the trusted person you can talk to when you feel worried?"],
  ["Both", "Choose life. Choose dreams. Choose a drug-free life. Thank you for listening!"],
];

export const ROLES: [string, string][] = [
  ["🎙️ Hosts (2)", "Welcome, link the segments, read headlines"],
  ["📝 Script writers", "Write and check the daily script with a teacher"],
  ["🎧 Sound engineer", "Plays jingles, music and recordings; keeps volume steady"],
  ["🔎 Researchers", "Collect facts, quotes and quiz questions"],
  ["🎤 Reporters", "Gather school news and interview classmates"],
  ["👩‍🏫 Teacher in-charge", "Approves every script and recording before it goes on air"],
];

export const RESOURCES: [string, string, string][] = [
  ["NCERT", "Free textbooks, stories and audio for all classes", "https://ncert.nic.in"],
  ["CBSE", "Circulars, health and life-skills material for schools", "https://www.cbse.gov.in"],
  ["TED-Ed: Building Character", "A 7-lesson video series on values (each lesson about 4–6 minutes)", "https://ed.ted.com"],
  ["MoHFW (Health Ministry)", "Health and drug-awareness material for children", "https://main.mohfw.gov.in"],
];

export const SETUP_NOTES = [
  "PA system: play this page from one computer or phone connected to the school speakers. Test the volume before the first period.",
  "Autoplay: most browsers block sound until someone taps Play, so press Play once to start each programme.",
  "Workflow: students write → teacher approves → record or read live → play from this page → students answer the reflection question in class.",
  "Keep every programme short. Ten minutes is long enough to hold attention.",
];

export const SAFETY = [
  "Use only music, stories and videos that the school has the right to use. Credit the author or the source on air.",
  "Never use a child’s full name, photo, phone number or address in a public recording without parents’ written permission.",
  "Teacher must listen to and approve every recording before it is uploaded here.",
  "No advertising, politics or religious arguments. Keep language kind and age-appropriate.",
  "Guest speakers talk in the school’s presence; recordings are shared only with their consent.",
];

/** Today's topic: day 1–30 of the month (31st repeats day 30). */
export const topicFor = (dayOfMonth: number) => TOPICS[Math.min(Math.max(dayOfMonth, 1), 30) - 1];

export function audioKind(url: string): "youtube" | "audio" | "link" {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be" || h.endsWith("youtube.com")) return "youtube";
    if (/\.(mp3|m4a|wav|ogg|aac)$/i.test(u.pathname)) return "audio";
  } catch {}
  return "link";
}
