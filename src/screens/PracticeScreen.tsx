import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { maskText, mulberry32 } from '../core/masking';
import { StoredText } from '../core/store';

const REVEAL_MS = 2000;

type Props = {
  text: StoredText;
  onSaveSliders: (lettersShown: number, wordsShown: number) => void;
  onBack: () => void;
};

export function PracticeScreen({ text, onSaveSliders, onBack }: Props) {
  const theme = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const [letters, setLetters] = useState(text.lettersShown);
  const [words, setWords] = useState(text.wordsShown);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [peeked, setPeeked] = useState<Set<number>>(new Set());

  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  };

  const peek = (i: number) => {
    const old = timers.current.get(i);
    if (old) clearTimeout(old);
    setPeeked((p) => new Set(p).add(i));
    timers.current.set(
      i,
      setTimeout(() => {
        timers.current.delete(i);
        setPeeked((p) => {
          const n = new Set(p);
          n.delete(i);
          return n;
        });
      }, REVEAL_MS),
    );
  };

  const tokens = useMemo(
    () => maskText(text.body, letters, words, mulberry32(seed)),
    [text.body, letters, words, seed],
  );

  const reshuffle = () => {
    setSeed(Math.floor(Math.random() * 2 ** 31));
    clearTimers();
    setPeeked(new Set());
  };

  const change = (l: number, w: number) => {
    const L = Math.round(l);
    const W = Math.round(w);
    setLetters(L);
    setWords(W);
    onSaveSliders(L, W);
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack} hitSlop={12} style={s.btn}>
          <Text style={s.link}>‹ Back</Text>
        </Pressable>
        <Text style={s.title} numberOfLines={1}>{text.title}</Text>
        <View style={s.btn} />
      </View>

      <ScrollView style={s.bodyBox}>
        <Text style={s.body} testID="body">
          {tokens.map((t, i) => {
            if (t.kind === 'other') return <Text key={i}>{t.text}</Text>;
            const shown = peeked.has(i);
            const masked = t.display !== t.text;
            return (
              <Text
                key={i}
                testID={`token-${i}`}
                style={t.wordHidden && !shown ? s.hidden : shown ? s.peek : undefined}
                onPress={masked ? () => peek(i) : undefined}
              >
                {shown ? t.text : t.display}
              </Text>
            );
          })}
        </Text>
      </ScrollView>

      <View style={s.sliders}>
        <Pressable onPress={reshuffle} accessibilityRole="button" style={s.shuffle}>
          <Text style={s.shuffleIcon}>⟳</Text>
          <Text style={s.shuffleText}>Reshuffle</Text>
        </Pressable>
        <View style={s.sliderCol}>
        <Text style={s.label}>Letters shown: {letters}%</Text>
        <Slider
          testID="letters-slider"
          minimumValue={0}
          minimumTrackTintColor={theme.accent}
          maximumTrackTintColor={theme.border}
          thumbTintColor={theme.accent}
          maximumValue={100}
          step={1}
          value={letters}
          onValueChange={(v: number) => change(v, words)}
        />
        <Text style={s.label}>Words shown: {words}%</Text>
        <Slider
          testID="words-slider"
          minimumValue={0}
          minimumTrackTintColor={theme.accent}
          maximumTrackTintColor={theme.border}
          thumbTintColor={theme.accent}
          maximumValue={100}
          step={1}
          value={words}
          onValueChange={(v: number) => change(letters, v)}
        />
        </View>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: t.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 4 },
  btn: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center', fontWeight: '600', fontSize: 16, color: t.text, marginHorizontal: 8 },
  link: { color: t.accent, fontSize: 16, fontWeight: '500' },
  bodyBox: { flex: 1, paddingHorizontal: 20 },
  body: { fontSize: 22, lineHeight: 36, color: t.text, paddingVertical: 12 },
  hidden: { color: t.blank },
  peek: { color: t.accent, fontWeight: '600' },
  sliders: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, paddingBottom: 12, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border },
  sliderCol: { flex: 1 },
  shuffle: { width: 72, height: 72, borderRadius: 14, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  shuffleIcon: { color: t.onAccent, fontSize: 28, lineHeight: 32 },
  shuffleText: { color: t.onAccent, fontSize: 11, fontWeight: '600' },
  label: { marginTop: 8, fontSize: 14, color: t.muted },
});
