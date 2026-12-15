export type Token = {
  kind: 'word' | 'other';
  /** original text */
  text: string;
  /** text to render (hidden letters replaced by '_') */
  display: string;
  /** true when the whole word is hidden (tappable to peek) */
  wordHidden: boolean;
};

export type Rng = () => number;

/** Small deterministic PRNG so masking is testable. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TOKEN_RE = /[\p{L}\p{N}]+|[^\p{L}\p{N}]+/gu;
const WORD_RE = /^[\p{L}\p{N}]/u;

export function tokenize(text: string): Token[] {
  return (text.match(TOKEN_RE) ?? []).map((t) => ({
    kind: WORD_RE.test(t) ? 'word' : 'other',
    text: t,
    display: t,
    wordHidden: false,
  }));
}

/** Set of `count` distinct indexes in [0, n), chosen uniformly. */
function pick(n: number, count: number, rng: Rng): Set<number> {
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return new Set(idx.slice(0, count));
}

const clampPct = (p: number) => Math.min(100, Math.max(0, p));
const hiddenCount = (n: number, shownPct: number) => Math.round((n * (100 - clampPct(shownPct))) / 100);

/**
 * Hides letters (a share of each word, independently) and whole words at random.
 * The same rng seed always yields nested hidden sets, so moving a slider only adds or removes blanks.
 * @param lettersShown percent of letters left visible (0-100)
 * @param wordsShown percent of words left visible (0-100)
 */
export function maskText(text: string, lettersShown: number, wordsShown: number, rng: Rng): Token[] {
  const tokens = tokenize(text);
  const words = tokens.filter((t) => t.kind === 'word');

  const hiddenWords = pick(words.length, hiddenCount(words.length, wordsShown), rng);
  words.forEach((w, i) => {
    const chars = [...w.text];
    // Always draw from the rng so the permutation (and thus stability) doesn't depend on the sliders.
    const hiddenLetters = pick(chars.length, hiddenCount(chars.length, lettersShown), rng);
    if (hiddenWords.has(i)) {
      w.wordHidden = true;
      w.display = '_'.repeat(chars.length);
      return;
    }
    w.display = chars.map((c, k) => (hiddenLetters.has(k) ? '_' : c)).join('');
  });
  return tokens;
}
