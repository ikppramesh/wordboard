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
  ["3:56–4:00 PM", "Jana Gana Mana", "4 min", "National anthem"],
];
export const TIP = "Keep individual audio items between 3 and 7 minutes. Use remaining time for introductions, announcements, student participation and transitions. During lunch, keep the volume comfortable and include quiet intervals.";

/** Monday … Saturday: theme, focus, morning, lunch, afternoon, student contribution */
/** A YouTube video, checked to exist and to allow embedding. */
export type Video = { id: string; title: string; channel: string; len: string };
const v = (id: string, title: string, channel: string, len: string): Video => ({ id, title, channel, len });

export const VANDE_MATARAM = [v("dm8ZdK8b0oY", "150 Years of Vande Mataram", "Ministry of Culture, Govt. of India", "3:16")];
export const JANA_GANA_MANA = [v("HtMF973tXIY", "Jana Gana Mana – National Anthem with lyrics", "Shemaroo", "1:02")];
const ANNA = v("1x8EgXu51Qc", "Annapoorne Sadapoorne (food prayer)", "Strumm Spiritual", "3:05");
const BRAHMARPANAM = v("xl3JulDyR6s", "Brahmarpanam – food prayer", "Sai Bhajans", "1:00");
const FLUTE = v("M_qRB-HbOpg", "Peaceful flute – Pandit Hariprasad Chaurasia (play till 1:00 PM)", "Saregama Hindustani Classical", "long");

export const PROGRAMME: Record<string, { morning: Video[]; lunch: Video[]; afternoon: Video[] }> = {
  Monday: {
    morning: [v("qVcJmyvrKSw", "3 Fables About Truth and Honesty", "Little Fox – Kids Stories", "13:33")],
    lunch: [ANNA, BRAHMARPANAM, v("hJbbXX6ldT8", "A Dinner of My Life – Dr Abdul Kalam story", "Pebbles Kids Stories", "4:46"), FLUTE],
    afternoon: [v("xkw9WWo16Pg", "Self Discipline – moral story", "Read With Promila", "3:02"), v("SczhbM-nno0", "The Honest Woodcutter", "Educatup Learning", "2:19")],
  },
  Tuesday: {
    morning: [v("COxB_GvdzWI", "Invention of Paper – Dr. Binocs", "Peekaboo Kidz", "7:55"), v("Ok-xpKjKp2g", "How AI Works", "Code.org (CodeAI)", "1:30"), v("29L1WyqjoYg", "Story of Mission Chandrayaan-3", "Peekaboo Kidz", "6:21")],
    lunch: [ANNA, v("2K_A_UNibAw", "School Topper – Dr Abdul Kalam story", "Pebbles Kids Stories", "6:59"), v("ndDpjT0_IM0", "How Your Brain Works – Dr. Binocs", "Peekaboo Kidz", "4:49"), FLUTE],
    afternoon: [v("FUfKMcanxfk", "The Life of Olympic Medallist PV Sindhu", "Brut India", "5:59")],
  },
  Wednesday: {
    morning: [v("RptRjBZXeE0", "How to handwash correctly", "UNICEF India", "1:50"), v("tsgyWIsYvxs", "Food Pyramid – Dr. Binocs", "Peekaboo Kidz", "5:25"), v("3ZHYQ6f1BhU", "Cavities – Dr. Binocs", "Peekaboo Kidz", "4:42"), v("kwqjTIO_fLY", "Say No To Drugs", "DOH Academy", "0:32")],
    lunch: [ANNA, BRAHMARPANAM, v("gV9386Jv21c", "Are Vegetables Really Healthy? – Dr. Binocs", "Peekaboo Kidz", "3:16"), FLUTE],
    afternoon: [v("_eCHrcq5wRY", "Learn Yoga – Surya Namaskar", "APPUSERIES", "3:26"), v("Vs-MyQgfH3A", "Coping Skills – Managing Feelings & Emotions", "Mental Health Center Kids", "5:30")],
  },
  Thursday: {
    morning: [v("BpE9FuYCqB0", "The Foolish Lion and the Clever Rabbit (Panchatantra)", "T-Series Kids Hut", "6:09"), v("9D1hV0VgXH0", "The Monkey and the Crocodile (Panchatantra)", "FlueeToons", "2:46"), v("g0K18yj7Qmk", "Eklavya – Mahabharata", "Pebbles", "1:38"), v("Ia83wT0TbOg", "Hanuman Meets Ram – Ramayana", "Geethanjali Kids", "7:32")],
    lunch: [v("O3UGXvKE8pI", "Vakratunda Mahakaya – Ganesh Shloka", "Saregama Kids", "4:24"), v("O4RO7Hnd3Vc", "Saraswati Namastubhyam with lyrics", "Manutopia", "3:25"), v("vuJl97ZGiSI", "Tenali Raman – the chess story", "Bloomtelly Kids", "4:49"), FLUTE],
    afternoon: [v("eeqQCyQOCPg", "Be an Upstander – Prevent Bullying", "The NED Shows", "4:01")],
  },
  Friday: {
    morning: [v("QlaYLOHl3bQ", "Freedom Fighters of India for Kids", "Kutuki", "4:48"), v("ZrN4y4zyJ1c", "Mahatma Gandhi and the Salt March", "Peekaboo Kidz", "6:42"), v("belXC_IoW4o", "How to Take Care of the Environment", "Fun World For Kids", "4:42")],
    lunch: [ANNA, v("qVM1IYO4fHg", "Vande Mataram", "Doordarshan National", "6:41"), v("sRd04r7mDjA", "Dr Abdul Kalam stories", "Pebbles Kids Stories", "23:46"), FLUTE],
    afternoon: [v("aT61nwd5U-s", "Road Safety & Traffic Rules", "T-Series Kids Hut", "6:02"), v("ALafNmKrfoM", "Save Water, Save the Earth", "T-Series Kids Hut", "4:02")],
  },
  Saturday: {
    morning: [v("rKB1_wBueFM", "Jack and the Beanstalk", "British Council – LearnEnglish Kids", "3:25"), v("9Q2t6o5TlwI", "The Bear and the Bee (UK English)", "The Fable Cottage", "3:38"), v("-qWX4KnuQcs", "Tongue Twisters – pronunciation practice", "Easy English Boana", "2:59"), v("tv6eCHYsOS4", "20 Riddles to Test Your Intelligence", "M-Quiz", "7:05")],
    lunch: [v("gNiC09Zr368", "Asato Ma Sadgamaya – Shanti Mantra", "Just Sudha Spirituality", "0:44"), ANNA, v("CcxH4GpoNcg", "The Blue Jackal (Panchatantra)", "BookBox.com", "5:17"), FLUTE],
    afternoon: [v("FUfKMcanxfk", "The Life of Olympic Medallist PV Sindhu", "Brut India", "5:59")],
  },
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

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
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
