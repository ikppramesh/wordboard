export type Level = 1 | 2 | 3;

/** Word levels: 1 Easy, 2 Medium, 3 Higher. Shared by the server and the browser. */
export const LEVELS: Record<Level, { en: string; te: string; cls: string }> = {
  1: { en: "Easy", te: "సులభం", cls: "lv1" },
  2: { en: "Medium", te: "మధ్యమం", cls: "lv2" },
  3: { en: "Higher", te: "ఉన్నత", cls: "lv3" },
};

export const LEVEL_LIST: Level[] = [1, 2, 3];

export function toLevel(v: unknown, fallback: Level = 2): Level {
  const n = Number(v);
  return n === 1 || n === 2 || n === 3 ? n : fallback;
}
