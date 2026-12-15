import { TextStore, KeyValue } from './store';

const memoryKV = (): KeyValue => {
  const m = new Map<string, string>();
  return {
    getItem: async (k) => m.get(k) ?? null,
    setItem: async (k, v) => void m.set(k, v),
  };
};

describe('TextStore', () => {
  it('starts empty', async () => {
    expect(await new TextStore(memoryKV()).list()).toEqual([]);
  });
  it('adds a text with sliders at 100 and persists it', async () => {
    const kv = memoryKV();
    const s = new TextStore(kv);
    const t = await s.add('Poem', 'Roses are red');
    expect(t).toMatchObject({ title: 'Poem', body: 'Roses are red', lettersShown: 100, wordsShown: 100 });
    expect(await new TextStore(kv).list()).toHaveLength(1);
  });
  it('gives unique ids', async () => {
    const s = new TextStore(memoryKV());
    const a = await s.add('a', 'x');
    const b = await s.add('b', 'y');
    expect(a.id).not.toBe(b.id);
  });
  it('updates title and body', async () => {
    const s = new TextStore(memoryKV());
    const t = await s.add('a', 'x');
    await s.update(t.id, { title: 'b', body: 'y' });
    expect(await s.get(t.id)).toMatchObject({ title: 'b', body: 'y' });
  });
  it('saves slider state per text, independently', async () => {
    const kv = memoryKV();
    const s = new TextStore(kv);
    const a = await s.add('a', 'x');
    const b = await s.add('b', 'y');
    await s.saveSliders(a.id, 30, 60);
    const again = new TextStore(kv);
    expect(await again.get(a.id)).toMatchObject({ lettersShown: 30, wordsShown: 60 });
    expect(await again.get(b.id)).toMatchObject({ lettersShown: 100, wordsShown: 100 });
  });
  it('clamps and rounds slider values', async () => {
    const s = new TextStore(memoryKV());
    const a = await s.add('a', 'x');
    await s.saveSliders(a.id, 140, -5.4);
    expect(await s.get(a.id)).toMatchObject({ lettersShown: 100, wordsShown: 0 });
  });
  it('removes a text', async () => {
    const s = new TextStore(memoryKV());
    const a = await s.add('a', 'x');
    await s.remove(a.id);
    expect(await s.list()).toEqual([]);
  });
  it('survives corrupted storage', async () => {
    const kv = memoryKV();
    await kv.setItem('lembrador:texts', '{not json');
    expect(await new TextStore(kv).list()).toEqual([]);
  });
});
