/** Neti Bala Siksha School Radio: weekly programme plan (2026–27) and the shape of uploaded programmes. */
export type RadioItem = { id: string; date: string; title: string; topic: string; speaker: string; language: string; playlist: string; url: string };
export type RadioSuggestion = { id: string; at: string; name: string; text: string };
export const PLAYLISTS = ["National Songs", "Word of the Day", "Morning Learning Hour", "Lunch with Learning", "Life Skills & Sports", "Stories", "Shlokas & Prayers", "Student Voices"] as const;

export const TAGLINE = "Listen • Learn • Think • Grow";
export const PURPOSE = "Neti Bala Siksha School Radio is a daily learning companion for children. It promotes good behaviour, moral values, English communication, scientific thinking, health awareness, sportsmanship, patriotism and life skills.";

/** [time, programme, duration, content] */
export const TIMETABLE: [string, string, string, string][] = [
  ["9:05–9:10 AM", "Vande Mataram", "5 min", "National song"],
  ["9:10–9:15 AM", "English Word of the Day", "5 min", "Word, pronunciation, meaning, synonyms and example sentence"],
  ["10:40–10:55 AM", "Morning Learning Hour", "15 min", "Moral stories, knowledge, science, expert talks and weekly theme"],
  ["12:15–1:00 PM", "Lunch with Learning", "45 min", "Anna Prarthana, Sanskrit shlokas, moral thoughts, stories and soft instrumental music"],
  ["2:30–2:40 PM", "Life Skills & Sports Hour", "10 min", "Behavioural talks, good habits, sports, motivation and teamwork"],
  ["3:56–4:00 PM", "National Anthem", "4 min", "National anthem"],
];
export const TIP = "Keep individual audio items between 3 and 7 minutes. Use remaining time for introductions, announcements, student participation and transitions. During lunch, keep the volume comfortable and include quiet intervals.";

/** Monday … Saturday: theme, focus, morning, lunch, afternoon, student contribution */
/** A YouTube video from NCERT Official or DIKSHA Andhra Pradesh, checked to exist and to allow embedding. */
export type Lang = "English" | "Hindi" | "Telugu" | "Sanskrit" | "Music";
export type Video = { id: string; title: string; channel: string; len: string; lang: Lang };
const N = "NCERT Official", D = "DIKSHA Andhra Pradesh";
const v = (id: string, title: string, channel: string, len: string, lang: Lang): Video => ({ id, title, channel, len, lang });
export const CHANNELS: [string, string][] = [["NCERT Official", "https://www.youtube.com/@ncertofficial"], ["DIKSHA Andhra Pradesh", "https://www.youtube.com/@DIKSHA_ANDHRA_PRADESH"]];
export const LANG_FLAG: Record<Lang, string> = { English: "🇬🇧 English", Hindi: "हिंदी Hindi", Telugu: "తెలుగు Telugu", Sanskrit: "संस्कृत Sanskrit", Music: "🎵 Music" };

export const VANDE_MATARAM = [v("-3GwAV_iI5c", "Vande Mataram (Sing Along With Me)", N, "1:47", "Sanskrit")];
export const JANA_GANA_MANA = [v("uOEXNsPgvJ0", "National Anthem (Sing Along With Me)", N, "1:01", "English")];
const TELUGU_SONG = v("ud4TC8pKBcU", "Pillallara Pappallara (Sing Along With Me)", N, "4:12", "Telugu");

/** Language of the anchor's opening line for each programme of the day (Hindi, English and Telugu by turns). */
export const SLOT_LANG: Record<string, { morning: Lang; lunch: Lang; afternoon: Lang }> = {
  Monday: { morning: "English", lunch: "Telugu", afternoon: "Telugu" },
  Tuesday: { morning: "English", lunch: "Hindi", afternoon: "English" },
  Wednesday: { morning: "Telugu", lunch: "Hindi", afternoon: "Telugu" },
  Thursday: { morning: "Hindi", lunch: "Hindi", afternoon: "Hindi" },
  Friday: { morning: "English", lunch: "Hindi", afternoon: "English" },
  Saturday: { morning: "English", lunch: "Telugu", afternoon: "Hindi" },
};

export const PROGRAMME: Record<string, { morning: Video[]; lunch: Video[]; afternoon: Video[] }> = {
  Monday: {
    morning: [v("7r8s-qwFIZs", "Lion and the Mouse", N, "4:15", "English"), v("LqIrzHQ-3UA", "Fox and the Crow", N, "4:16", "English"), v("vxUhTy04tmU", "Six Wise Men", N, "7:46", "English")],
    lunch: [TELUGU_SONG, v("5-CgzAxl5TM", "Values and Responsible Citizenship", N, "5:00", "English"), v("1xb7z6Ni8LI", "Rag Bhairavi (instrumental)", N, "8:29", "Music"), v("vAzW1c--LqY", "Rag Bhairav (instrumental)", N, "8:07", "Music")],
    afternoon: [v("YailXqwElH0", "Interpersonal Relationships", N, "4:40", "Telugu"), v("X4GMmq4BU0g", "Mental Health Awareness", D, "0:41", "English")],
  },
  Tuesday: {
    morning: [v("zjfB_myi0sw", "Air Exerts Pressure", N, "4:05", "English"), v("8iC6tKl57tE", "Light travels in a straight line", N, "1:20", "English"), v("BBpQsrx5K6c", "Image formation by a concave mirror", N, "7:01", "English"), v("tbFesWjmP0k", "Dr. A.P.J. Abdul Kalam", N, "1:23", "English")],
    lunch: [v("tCaWaK1IKSU", "Hind Desh Ke Nivasi (Sing Along With Me)", N, "4:00", "Hindi"), v("rMChOLrMbFA", "Birbal's Khichdi", N, "5:54", "Hindi"), v("fiRfulUvldU", "Rag Malkauns (instrumental)", N, "9:16", "Music")],
    afternoon: [v("Dc42DYan9DY", "Khel Yatra – Warm up and Cool Down", N, "8:26", "English")],
  },
  Wednesday: {
    morning: [v("0K3MU2reyuQ", "Growing up Healthy", N, "4:12", "Telugu"), v("s1evrsrojcs", "Nutrition, Health and Sanitation", N, "6:21", "Telugu"), v("2TiRRabLgpo", "Prevention of Substance Misuse (say no to drugs)", N, "5:19", "Telugu")],
    lunch: [v("IpDXzF_8dFQ", "Safai Hai Zaroori", N, "1:37", "Telugu"), v("CDnbN69R20E", "Growing up healthy", N, "4:20", "Hindi"), v("PYZ5oC0yjGA", "Rag Ahir Bhairav (instrumental)", N, "11:33", "Music")],
    afternoon: [v("5AodGd9kNE8", "Emotional Well-being and Mental Health", N, "4:58", "Telugu"), v("AipCTjea5iA", "PM SHRI Yoga – Chair Yoga, Sitting tall (stop at 2:40 PM)", D, "47:41", "English")],
  },
  Thursday: {
    morning: [v("7quDfk5WEaQ", "Arjun Ka Nishana (Mahabharata)", N, "6:04", "Hindi"), v("esWQJh96JAE", "Chalak Lomdi", N, "8:11", "Hindi")],
    lunch: [v("1UfQEKdhf_U", "Himalaya – Sohanlal Dwivedi (geet)", N, "4:32", "Hindi"), v("JoUbplZbqUg", "Aa Rahi Ravi Ki Sawari – Harivansh Rai Bachchan", N, "5:50", "Hindi"), v("-ScgMMY5DYk", "Basanti Hawa – Kedarnath Agrawal", N, "8:45", "Hindi"), v("nLw5klz6zas", "Rag Jai Jai Wanti (instrumental)", N, "7:26", "Music")],
    afternoon: [v("hOUZATi7gKY", "Olympic", N, "10:32", "Hindi")],
  },
  Friday: {
    morning: [v("O3DhsP7kWQU", "Subramania Bharathi", N, "7:16", "English"), v("gh8rrb7ohG4", "Maulana Abul Kalam Azad", N, "7:48", "Hindi")],
    lunch: [v("5jxDuE34HV4", "Jai Jan Bharat Jan Man Abhimat", N, "3:53", "Hindi"), v("F4uC_sh20X8", "Sare Jahan Se Achcha (Sing Along With Me)", N, "3:35", "Hindi"), v("5kBIJPEl9q4", "Honge Kaamyab (Sing Along With Me)", N, "3:14", "Hindi"), v("t-9oyWXc4jU", "Rag Vrindawani Sarang (instrumental)", N, "7:19", "Music")],
    afternoon: [v("8scsV4kTcM8", "Jojo on the road (road safety)", N, "7:39", "English"), v("CPKfnaspgo8", "Water Conservation", N, "1:41", "English")],
  },
  Saturday: {
    morning: [v("4ej8keSlW0w", "The Cap Seller and the Monkeys", N, "9:02", "English"), v("rLxQ5mbISZo", "Tap and spell", D, "4:02", "English")],
    lunch: [TELUGU_SONG, v("SWkqDG1ZffY", "NIPUN Andhra song", D, "5:07", "Telugu"), v("qX9n4-c0zCg", "Birbal Finds the Thief", N, "7:47", "English"), v("eas36Yart8o", "Rag Poorwi (instrumental)", N, "8:46", "Music")],
    afternoon: [v("ToybB7cwRlQ", "Khel Sandhya", N, "6:32", "Hindi"), v("ODOhRza5NHs", "A song on NIPUN Bharat", D, "2:52", "Telugu")],
  },
};

/** The anchor's first line in each language (spoken before the English announcement). */
export const HELLO: Partial<Record<Lang, { text: string; lang: string }>> = {
  Hindi: { text: "नमस्ते बच्चों! नेति बाल शिक्षा स्कूल रेडियो में आपका स्वागत है।", lang: "hi-IN" },
  Telugu: { text: "నమస్కారం పిల్లలూ! నేటి బాల శిక్ష స్కూల్ రేడియోకి స్వాగతం.", lang: "te-IN" },
};

export type RadioDay = { day: string; theme: string; focus: string; morning: string; lunch: string; afternoon: string; student: string };
export const WEEK: RadioDay[] = [
  { day: "Monday", theme: "Mind & Manners", focus: "Values, discipline, respect, kindness and good habits", morning: "Moral story; honesty, respect or kindness", lunch: "Anna Prarthana; value-based shlokas; peaceful instrumental music", afternoon: "Discipline, classroom behaviour, respect for teachers and elders", student: "One student narrates a moral story" },
  { day: "Tuesday", theme: "Tech & Tomorrow", focus: "Science, inventions, AI, technology and careers", morning: "Science facts, inventions, AI for children and innovators", lunch: "Food gratitude prayer; inspiring stories; science audio", afternoon: "Sports technology, teamwork, confidence and career motivation", student: "Young scientist explains one invention" },
  { day: "Wednesday", theme: "Well-being", focus: "Health, yoga, nutrition, hygiene and drug awareness", morning: "Health stories, hygiene, nutrition and drug awareness", lunch: "Food prayer; healthy eating messages; relaxation music", afternoon: "Yoga, exercise, emotional well-being and healthy habits", student: "Health captain shares one healthy habit" },
  { day: "Thursday", theme: "Tales & Talents", focus: "Panchatantra, Ramayana, Mahabharata, poems and student talent", morning: "Panchatantra, Ramayana and Mahabharata stories", lunch: "Sanskrit shlokas; inspirational stories; poems", afternoon: "Sports stories, leadership, sportsmanship and handling failure", student: "Students recite poems and narrate stories" },
  { day: "Friday", theme: "Freedom & Facts", focus: "Indian history, patriotism, civic sense, environment and GK", morning: "Freedom fighters, Indian history, GK and environment", lunch: "Anna Prarthana; patriotic songs and inspiring thoughts", afternoon: "Road safety, civic sense, cleanliness and environment", student: "Student presents one historical or environmental fact" },
  { day: "Saturday", theme: "Spell & Speak", focus: "English, spelling bee, communication, public speaking and weekly quiz", morning: "English stories, pronunciation, riddles and spelling bee", lunch: "Prayer; inspirational talks; student songs and performances", afternoon: "Sports quiz, motivation, achievements and weekly recap", student: "English quiz, spelling bee and student interviews" },
];

const yt = (q: string) => `https://www.youtube.com/@ncertofficial/search?query=${encodeURIComponent(q.replace(/ for (kids|children|school children|students)$/i, ""))}`;
export type Link = [string, string];

export const STORIES: { title: string; episodes: string; links: Link[] }[] = [
  { title: "Panchatantra", episodes: "The Lion and the Rabbit; The Monkey and the Crocodile; The Blue Jackal; The Tortoise and the Geese; The Loyal Mongoose.", links: [["Panchatantra moral stories for children", yt("Panchatantra moral stories for children")], ["NCERT children's stories", yt("NCERT children's stories")]] },
  { title: "Ramayana", episodes: "Rama's obedience to his parents; Bharata's love and sacrifice; Hanuman's courage and devotion; Rama and Sugriva's friendship; Jatayu's bravery.", links: [["Ramayana stories for children", yt("Ramayana stories for children")]] },
  { title: "Mahabharata", episodes: "Ekalavya's dedication; Arjuna's concentration; Yudhishthira's truthfulness; Krishna's guidance to Arjuna; Karna's generosity.", links: [["Mahabharata stories for school children", yt("Mahabharata stories for school children")]] },
];
export const STORY_NOTE = "Use these stories to discuss courage, truthfulness, kindness, responsibility and wise decision-making. Keep narration age-appropriate and inclusive.";

/** [shloka, purpose, link] */
export const SHLOKAS: [string, string, string][] = [
  ["Brahmarpanam – Bhagavad Gita 4.24", "Gratitude before food", yt("Brahmarpanam Bhagavad Gita 4.24 chanting")],
  ["Annapurne Sadapurne", "Gratitude for food", yt("Annapurne Sadapurne shloka")],
  ["Vakratunda Mahakaya", "Prayer for wisdom", yt("Vakratunda Mahakaya shloka")],
  ["Saraswati Vandana", "Prayer for knowledge", yt("Saraswati Vandana for children")],
  ["Sarve Bhavantu Sukhinah", "Well-being of all", yt("Sarve Bhavantu Sukhinah shloka")],
  ["Asato Ma Sadgamaya", "Prayer for truth and light", yt("Asato Ma Sadgamaya shloka")],
];
/** [time, what] */
export const LUNCH_SEQUENCE: [string, string][] = [
  ["12:15–12:20", "Anna Prarthana and Brahmarpanam"],
  ["12:20–12:30", "Shlokas and simple meanings"],
  ["12:30–12:40", "Inspirational story"],
  ["12:40–12:50", "Healthy eating and gratitude"],
  ["12:50–1:00", "Soft instrumental music and peaceful thoughts"],
];

export const BEHAVIOUR_TOPICS = ["Respect teachers and classmates", "Control anger", "Prevent bullying", "Use mobile phones wisely", "Develop self-discipline", "Say no to drugs and tobacco", "Become a responsible student"];
export const BEHAVIOUR_LINKS: Link[] = [["Good habits and life skills for school children", yt("good habits and life skills for school children")], ["UNICEF life-skills videos", yt("UNICEF life skills videos")]];
export const SPORTS_TOPICS = ["Daily physical activity", "Teamwork and leadership", "Winning and losing gracefully", "Olympic values", "Inspiring Indian sportspersons", "Yoga and fitness", "Fair play"];
export const SPORTS_LINKS: Link[] = [["Olympic values education", yt("Olympic values education")], ["Khelo India and school fitness", yt("Khelo India school fitness")], ["Yoga for school children", yt("yoga for school children")]];

/** [resource, link text, url, useful content] */
export const OFFICIAL: [string, string, string, string][] = [
  ["NCERT", "NCERT", "https://ncert.nic.in", "Textbooks, learning resources and educational material"],
  ["NCERT ePathshala", "ePathshala", "https://epathshala.nic.in", "Digital books and available audio/video learning resources"],
  ["DIKSHA", "DIKSHA", "https://diksha.gov.in", "Curriculum-based videos, quizzes and multilingual resources"],
  ["UNICEF", "UNICEF YouTube", "https://www.youtube.com/@unicef", "Child rights, health, safety, education and well-being"],
  ["WHO", "WHO YouTube", "https://www.youtube.com/@WHO", "Health, nutrition, activity and healthy lifestyles"],
  ["Sports Authority of India", "SAI", "https://sportsauthorityofindia.nic.in", "Sports development, fitness and sporting inspiration"],
];

/** [category, link text, url] */
export const COLLECTIONS: [string, string, string][] = ([
  ["Moral stories", "Short moral stories"], ["English stories", "English stories for kids"], ["GK quiz", "General knowledge quiz for kids"],
  ["Science facts", "Science facts for kids"], ["AI awareness", "AI for students"], ["Drug awareness", "Drug prevention for students"],
  ["Road safety", "Road safety for kids"], ["Environment", "Environment protection for kids"], ["Public speaking", "Public speaking for students"],
  ["Motivational talks", "Student motivation"], ["Sportsmanship", "Teamwork and fair play"], ["Riddles", "Riddles and brain teasers for kids"],
] as [string, string][]).map(([c, q]) => [c, q, yt(q)]);

export const COPYRIGHT = [
  "Prefer NCERT, DIKSHA and government educational resources, while checking the licence attached to each item.",
  "Public-domain story texts may be adapted into your own narration; check the copyright status of the particular translation.",
  "A video being available on YouTube does not automatically give permission to download, edit or rebroadcast it.",
  "Prefer audio explicitly licensed under Creative Commons or CC0, or obtain written permission for school broadcasting.",
  "Use properly licensed background music, for example from the YouTube Audio Library, and follow each track's licence and attribution requirements.",
  "Maintain a record of the source, creator, licence and permission for every recording.",
];
export const AUDIO_LIBRARY = "https://studio.youtube.com";

export const RECURRING = ["Word of the Week", "Thought for the Day", "Riddle of the Day", "One-Minute Speech", "Did You Know?", "Good Habit Challenge", "Sports Champion of the Week", "Student Reporter", "Quiz of the Week"];

export const OPENING = [
  "Good morning, dear students!",
  "Welcome to Neti Bala Siksha – Our School Radio.",
  "Let's begin another beautiful day with positive thoughts, good habits and a thirst for knowledge.",
  "Remember: Every day is an opportunity to learn something new, become a better person and make a difference.",
  "Stay tuned, listen carefully and enjoy learning!",
  "Neti Bala Siksha – Listen, Learn, Think and Grow!",
];

/** [role, job] */
export const COMMITTEE: [string, string][] = [
  ["Radio Coordinator", "English Teacher – selection and scheduling of programmes"],
  ["Technical Team", "Two students – audio preparation and playback"],
  ["Student Anchors", "Two students per day"],
  ["Content Team", "Teachers from English, Science, Social Studies and Physical Education"],
  ["Weekly Review", "Check whether programmes are useful, interesting and age-appropriate"],
];
export const ORGANISATION = "Create six folders on the school computer, one for each day, with subfolders for Morning, Lunch and Afternoon. Keep Vande Mataram, Word of the Day and the National Anthem in a separate daily folder. This makes broadcasting systematic and reduces daily preparation time.";

export const SETUP_NOTES = [
  "PA system: play this page from one computer or phone connected to the school speakers. Test the volume before 9:05 AM.",
  "Autoplay: browsers block sound until someone taps Play, so press Play once to start each programme.",
];

export function audioKind(url: string): "youtube" | "audio" | "link" {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be" || h.endsWith("youtube.com")) return "youtube";
    if (/\.(mp3|m4a|wav|ogg|aac)$/i.test(u.pathname)) return "audio";
  } catch {}
  return "link";
}

/** Anna Prarthana, recited in Telugu by the anchor at the start of lunch every day. */
export const ANNA_PRARTHANA: string[] = [
  "అన్నం పరబ్రహ్మ స్వరూపం.",
  "బ్రహ్మార్పణం బ్రహ్మ హవిః బ్రహ్మాగ్నౌ బ్రహ్మణా హుతమ్. బ్రహ్మైవ తేన గంతవ్యం బ్రహ్మకర్మ సమాధినా.",
  "అన్నపూర్ణే సదాపూర్ణే శంకర ప్రాణవల్లభే. జ్ఞాన వైరాగ్య సిద్ధ్యర్థం భిక్షాం దేహి చ పార్వతి.",
  "ఓం సహనావవతు. సహనౌ భునక్తు. సహవీర్యం కరవావహై. తేజస్వినావధీతమస్తు. మా విద్విషావహై. ఓం శాంతిః శాంతిః శాంతిః.",
  "మనకు ఆహారం ఇచ్చిన భగవంతునికి, రైతులకు, అమ్మానాన్నలకు కృతజ్ఞతలు. అందరం కలిసి ఆనందంగా భోజనం చేద్దాం.",
];

/** Telugu Anna Prarthana, played first at every lunch (chosen by the school). */
export const ANNA_PRARTHANA_VIDEO = v("x5y06hIiyYw", "Anna Prarthana – Annapoorne Sadapoorne (Telugu)", "Bhakti Om", "short", "Telugu");
