export type NewsItem = {
  id: string;
  date: string; // YYYY-MM-DD
  emoji: string;
  kind: string; // reel | post | event | award | news | about
  title: string;
  titleTe?: string;
  summary: string;
  link?: string;
  linkLabel?: string;
};
