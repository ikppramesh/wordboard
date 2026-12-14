export type Review = {
  id: string;
  name: string;
  rating: number; // 1–5
  message: string;
  created: string; // ISO time
  reply?: string; // the author's answer, shown under the review
  reaction?: string; // the author's reaction (👍, 👎 or an emoji), set from the Control Center sign-in
};

/** Reactions the author can give a review. */
export const REACTIONS = ["👍", "👎", "❤️", "😊", "😂", "😮", "🙏", "👏", "🎉", "🌟", "💯", "🤔"];
