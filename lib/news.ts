export type NewsItem = {
  id: string;
  date: string; // YYYY-MM-DD (decides which month's issue it appears in)
  emoji: string;
  kind: string; // article | announcement | achievement | photo | link | reel | post | event | award | news | about
  section?: string; // heading in the issue; empty = the default for the kind
  title: string;
  titleTe?: string;
  summary: string;
  link?: string;
  linkLabel?: string;
  image?: string; // optional picture URL (https://)
  hidden?: boolean; // hidden items are kept in the manager but not shown
  pinned?: boolean; // the lead story of its issue (only one per issue)
};
