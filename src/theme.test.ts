import { resolveScheme, nextPreference, themes, PrefStore } from './theme';

describe('resolveScheme', () => {
  it('follows the system when preference is system', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
  });
  it('falls back to light when the system gives no scheme', () => {
    expect(resolveScheme('system', null)).toBe('light');
    expect(resolveScheme('system', undefined)).toBe('light');
  });
  it('explicit preference wins over the system', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });
});

describe('nextPreference', () => {
  it('cycles system -> light -> dark -> system', () => {
    expect(nextPreference('system')).toBe('light');
    expect(nextPreference('light')).toBe('dark');
    expect(nextPreference('dark')).toBe('system');
  });
});

describe('themes', () => {
  const lum = (hex: string) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  it.each(['light', 'dark'] as const)('%s: text, muted and accent are readable on the background', (k) => {
    const t = themes[k];
    expect(contrast(t.text, t.bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(t.muted, t.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.accent, t.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.blank, t.bg)).toBeGreaterThanOrEqual(3);
    expect(contrast(t.danger, t.bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('PrefStore', () => {
  const kv = () => {
    const m = new Map<string, string>();
    return { getItem: async (k: string) => m.get(k) ?? null, setItem: async (k: string, v: string) => void m.set(k, v) };
  };
  it('defaults to system', async () => {
    expect(await new PrefStore(kv()).get()).toBe('system');
  });
  it('persists the preference', async () => {
    const k = kv();
    await new PrefStore(k).set('dark');
    expect(await new PrefStore(k).get()).toBe('dark');
  });
  it('ignores invalid stored values', async () => {
    const k = kv();
    await k.setItem('lembrador:theme', 'purple');
    expect(await new PrefStore(k).get()).toBe('system');
  });
});
