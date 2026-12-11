export type Review = {
  id: string;
  name: string;
  rating: number; // 1–5
  message: string;
  created: string; // ISO time
  reply?: string; // the author's answer, shown under the review
};
