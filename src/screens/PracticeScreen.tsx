import React, { useMemo, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { maskText, mulberry32 } from '../core/masking';
import { StoredText } from '../core/store';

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

  const tokens = useMemo(
    () => maskText(text.body, letters, words, mulberry32(seed)),
    [text.body, letters, words, seed],
  );

  const reshuffle = () => {
    setSeed(Math.floor(Math.random() * 2 ** 31));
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
        <Pressable onPress={reshuffle} hitSlop={12} style={s.btn}>
          <Text style={s.link}>Reshuffle</Text>
        </Pressable>
      </View>

      <ScrollView style={s.bodyBox}>
        <Text style={s.body} testID="body">
          {tokens.map((t, i) => {
            if (t.kind === 'other') return <Text key={i}>{t.text}</Text>;
            const shown = peeked.has(i);
            return (
              <Text
                key={i}
                testID={`token-${i}`}
                style={t.wordHidden && !shown ? s.hidden : shown ? s.peek : undefined}
                onPress={
                  t.wordHidden
                    ? () =>
                        setPeeked((p) => {
                          const n = new Set(p);
                          n.has(i) ? n.delete(i) : n.add(i);
                          return n;
                        })
                    : undefined
                }
              >
                {shown ? t.text : t.display}
              </Text>
            );
          })}
        </Text>
      </ScrollView>

      <View style={s.sliders}>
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
  body: { fontFamily: 'serif', fontSize: 22, lineHeight: 36, color: t.text, paddingVertical: 12 },
  hidden: { color: t.blank },
  peek: { color: t.accent, fontWeight: '600' },
  sliders: { padding: 20, paddingBottom: 12, backgroundColor: t.surface, borderTopWidth: 1, borderColor: t.border },
  label: { marginTop: 8, fontSize: 14, color: t.muted },
});
