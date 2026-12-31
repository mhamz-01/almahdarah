export interface Scene {
  /** how a visitor would say it: the chip they tap */
  ask: string;
  /** the opening line of the course's own page, and the words it sets in gold */
  line: string;
  turn: string;
  folder: string;
  /** webp scenes are bitmaps of the svg beside them: drawing its blurs live made the row stall */
  ext: "jpg" | "webp";
  /** the colours of that course's page */
  bg: string;
  accent: string;
}

export const scenes: Record<string, Scene> = {
  "quran-tafsir": {
    ask: "I read, but don\u2019t understand",
    line: "I\u2019ve finished it every Ramadan.",
    turn: "But never understood it.",
    folder: "tafsir",
    ext: "jpg",
    bg: "#04140f",
    accent: "#d9b45a",
  },
  "umdat-al-ahkam": {
    ask: "Am I praying right?",
    line: "Every video says something different.",
    turn: "Who do I follow?",
    folder: "hadith",
    ext: "webp",
    bg: "#1a090c",
    accent: "#eaa65c",
  },
  "arabic-language": {
    ask: "I keep falling back",
    line: "I tried everything.",
    turn: "It only got worse.",
    folder: "daa",
    ext: "webp",
    bg: "#071222",
    accent: "#e8b54a",
  },
  "aqeedah-at-tadmuriyyah": {
    ask: "I can\u2019t answer their doubts",
    line: "They asked me why,",
    turn: "and I had no answer.",
    folder: "tadmuriyyah",
    ext: "jpg",
    bg: "#0b0a1f",
    accent: "#d8b46a",
  },
  "aqeedah-al-wasitiyyah": {
    ask: "What should I believe?",
    line: "Everyone says something else about Allah.",
    turn: "Who is right?",
    folder: "wasitiyyah",
    ext: "webp",
    bg: "#08172c",
    accent: "#e2bd62",
  },
  "arbaeen-nawawi": {
    ask: "Where do I start?",
    line: "There\u2019s so much to learn.",
    turn: "Where do I even start?",
    folder: "arbaeen",
    ext: "webp",
    bg: "#061c20",
    accent: "#e2bd62",
  },
};
