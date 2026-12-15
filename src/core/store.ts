export interface KeyValue {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export type StoredText = {
  id: string;
  title: string;
  body: string;
  lettersShown: number;
  wordsShown: number;
  updatedAt: number;
};

const KEY = 'lembrador:texts';
const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

export class TextStore {
  constructor(private kv: KeyValue) {}

  async list(): Promise<StoredText[]> {
    const raw = await this.kv.getItem(KEY);
    if (!raw) return [];
    try {
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private save(texts: StoredText[]) {
    return this.kv.setItem(KEY, JSON.stringify(texts));
  }

  async get(id: string) {
    return (await this.list()).find((t) => t.id === id);
  }

  async add(title: string, body: string): Promise<StoredText> {
    const texts = await this.list();
    const t: StoredText = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      title,
      body,
      lettersShown: 100,
      wordsShown: 100,
      updatedAt: Date.now(),
    };
    await this.save([t, ...texts]);
    return t;
  }

  private async patch(id: string, p: Partial<StoredText>) {
    const texts = await this.list();
    await this.save(texts.map((t) => (t.id === id ? { ...t, ...p, updatedAt: Date.now() } : t)));
  }

  update(id: string, p: { title: string; body: string }) {
    return this.patch(id, p);
  }

  saveSliders(id: string, lettersShown: number, wordsShown: number) {
    return this.patch(id, { lettersShown: clamp(lettersShown), wordsShown: clamp(wordsShown) });
  }

  async remove(id: string) {
    await this.save((await this.list()).filter((t) => t.id !== id));
  }
}
