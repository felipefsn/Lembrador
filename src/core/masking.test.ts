import { tokenize, maskText, mulberry32, Token } from './masking';

const render = (t: Token[]) => t.map((x) => x.display).join('');

describe('tokenize', () => {
  it('splits words from punctuation and whitespace', () => {
    const t = tokenize('Hello, world!');
    expect(t.map((x) => [x.kind, x.text])).toEqual([
      ['word', 'Hello'],
      ['other', ', '],
      ['word', 'world'],
      ['other', '!'],
    ]);
  });
  it('handles accents and digits as word characters', () => {
    expect(tokenize('coração 42').filter((x) => x.kind === 'word').map((x) => x.text)).toEqual(['coração', '42']);
  });
  it('returns empty for empty text', () => {
    expect(tokenize('')).toEqual([]);
  });
});

describe('maskText', () => {
  const text = 'The quick brown fox, jumps over the lazy dog.';
  const rng = () => mulberry32(1);

  it('shows everything at 100/100', () => {
    expect(render(maskText(text, 100, 100, rng()))).toBe(text);
  });
  it('hides every letter at 0 letters shown, keeps punctuation and spaces', () => {
    expect(render(maskText('Hi, you!', 0, 100, rng()))).toBe('__, ___!');
  });
  it('hides every word at 0 words shown', () => {
    expect(render(maskText('Hi, you!', 100, 0, rng()))).toBe('__, ___!');
  });
  it('hides the requested proportion of words', () => {
    const t = maskText(text, 100, 50, rng());
    const words = t.filter((x) => x.kind === 'word');
    const hidden = words.filter((w) => w.wordHidden).length;
    expect(hidden).toBe(Math.round(words.length * 0.5));
  });
  it('hides the requested share of letters in each word independently', () => {
    const t = maskText('abcd abcdefgh xy', 50, 100, rng());
    const words = t.filter((x) => x.kind === 'word');
    const hiddenIn = (w: Token) => [...w.display].filter((c) => c === '_').length;
    expect(words.map(hiddenIn)).toEqual([2, 4, 1]);
  });
  it('keeps hidden sets stable for the same seed as the sliders move', () => {
    const hiddenPos = (l: number, w: number) =>
      new Set(
        [...render(maskText(text, l, w, mulberry32(7)))].flatMap((c, i) => (c === '_' ? [i] : [])),
      );
    const more = hiddenPos(30, 70);
    const less = hiddenPos(60, 85);
    expect([...less].every((i) => more.has(i))).toBe(true);
  });
  it('preserves length of every word', () => {
    const t = maskText(text, 30, 30, rng());
    expect(render(t).length).toBe(text.length);
  });
  it('is deterministic for the same seed and differs across seeds', () => {
    const a = render(maskText(text, 50, 50, mulberry32(1)));
    const b = render(maskText(text, 50, 50, mulberry32(1)));
    const c = render(maskText(text, 50, 50, mulberry32(2)));
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
  it('marks fully hidden words as peekable and exposes original text', () => {
    const t = maskText('Hi you', 100, 0, rng());
    const w = t.filter((x) => x.kind === 'word');
    expect(w.every((x) => x.wordHidden && x.text.length > 0)).toBe(true);
  });
  it('clamps out-of-range percentages', () => {
    expect(render(maskText('abc', 150, -10, rng()))).toBe('___');
  });
});
