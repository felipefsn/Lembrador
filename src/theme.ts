import { KeyValue } from './core/store';

export type Scheme = 'light' | 'dark';
export type Preference = 'system' | Scheme;

export type Theme = {
  scheme: Scheme;
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  blank: string;
  danger: string;
};

export const themes: Record<Scheme, Theme> = {
  light: {
    scheme: 'light',
    bg: '#F6F7FA',
    surface: '#FFFFFF',
    border: '#E1E4EB',
    text: '#14181F',
    muted: '#566073',
    accent: '#4338CA',
    onAccent: '#FFFFFF',
    blank: '#778297',
    danger: '#B42318',
  },
  dark: {
    scheme: 'dark',
    bg: '#0E1218',
    surface: '#171C25',
    border: '#262D3A',
    text: '#E9ECF2',
    muted: '#9AA4B5',
    accent: '#9DA9FF',
    onAccent: '#0E1218',
    blank: '#6A7589',
    danger: '#F1887C',
  },
};

export function resolveScheme(pref: Preference, system: Scheme | null | undefined): Scheme {
  return pref === 'system' ? (system ?? 'light') : pref;
}

const ORDER: Preference[] = ['system', 'light', 'dark'];
export const nextPreference = (p: Preference): Preference => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length];

const KEY = 'lembrador:theme';
export class PrefStore {
  constructor(private kv: KeyValue) {}
  async get(): Promise<Preference> {
    const v = await this.kv.getItem(KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
  }
  set(p: Preference) {
    return this.kv.setItem(KEY, p);
  }
}
