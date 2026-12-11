/** Open classes anyone can join from the dropdown. Their codes are CLASS1 … CLASS10. */
export const OPEN_CLASSES = Array.from({ length: 10 }, (_, i) => i + 1);
export const openClassCode = (n: number | string) => `CLASS${n}`;
/** 5 for "CLASS5"; null for a teacher's own class code. */
export const openClassNumber = (code: string) => {
  const m = /^CLASS(10|[1-9])$/.exec(code);
  return m ? Number(m[1]) : null;
};
