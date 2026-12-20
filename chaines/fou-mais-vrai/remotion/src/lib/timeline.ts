// Calage des plans et des sous-titres sur la voix (words.json / lines.json / scenes.json)

export type Word = { text: string; start: number; end: number; line: number };
export type Line = { line: number; text: string; start: number; end: number };
export type SceneRef = { id: string; line: number; word?: string };

export const FPS = 30;
export const LEAD = 3; // un plan démarre 3 images avant son mot

const norm = (s: string) => s.replace(/^«\s*/, '').toLowerCase();

export const wordTime = (words: Word[], lines: Line[], line: number, word?: string): number => {
  if (!word) return lines[line].start;
  const w = words.find((x) => x.line === line && norm(x.text).startsWith(word.toLowerCase()));
  if (!w) throw new Error(`Mot « ${word} » introuvable ligne ${line}`);
  return w.start;
};

export type Shot = { id: string; from: number; dur: number };

export const buildShots = (scenes: SceneRef[], words: Word[], lines: Line[], total: number): Shot[] => {
  const starts = scenes.map((s, i) => (i === 0 ? 0 : Math.max(0, Math.round(wordTime(words, lines, s.line, s.word) * FPS) - LEAD)));
  return scenes.map((s, i) => ({ id: s.id, from: starts[i], dur: (i + 1 < starts.length ? starts[i + 1] : total) - starts[i] }));
};

// Sous-titres : 1 à 3 mots, coupure après la ponctuation (STYLE.md §4)
export type Chunk = { text: string; from: number; to: number };

export const buildChunks = (words: Word[], total: number): Chunk[] => {
  const groups: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length === 3 || len > 18 || w.line !== cur[0].line)) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
    if (/[.,;:!?…»]$/.test(w.text)) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  return groups.map((g, i) => {
    const from = Math.round(g[0].start * FPS) - 1;
    const next = groups[i + 1];
    const lastEnd = Math.round(g[g.length - 1].end * FPS) + 8;
    const to = next ? Math.min(Math.round(next[0].start * FPS) - 1, Math.max(lastEnd, from + 6)) : total;
    return { text: g.map((w) => w.text).join(' '), from, to };
  });
};
