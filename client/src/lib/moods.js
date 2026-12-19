// Keep in sync with server/lib/moods.js. Labels are translated via moods.<id> and tags.<id>.
// Colors follow the mood score on a diverging scale (see --mood-* in index.css).
export const MOODS = [
  { id: "Happy", emoji: "😊", score: 5, color: "var(--mood-5)" },
  { id: "Calm", emoji: "😌", score: 4, color: "var(--mood-4)" },
  { id: "Okay", emoji: "😐", score: 3, color: "var(--mood-3)" },
  { id: "Anxious", emoji: "😰", score: 2, color: "var(--mood-2)" },
  { id: "Angry", emoji: "😠", score: 2, color: "var(--mood-2)" },
  { id: "Sad", emoji: "😢", score: 1, color: "var(--mood-1)" },
];

export const MOOD_BY_ID = Object.fromEntries(MOODS.map((mood) => [mood.id, mood]));

/** Closest mood for an average score, e.g. 4.3 -> Calm. */
export const moodForScore = (score) =>
  MOODS.reduce((best, mood) => (Math.abs(mood.score - score) < Math.abs(best.score - score) ? mood : best));

export const MOOD_TAGS = [
  "sleep",
  "exercise",
  "work",
  "study",
  "family",
  "friends",
  "relationship",
  "health",
  "money",
  "alone",
];
