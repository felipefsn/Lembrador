import React, { useMemo, useState } from 'react';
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
    <View style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onBack}>
          <Text style={s.link}>‹ Back</Text>
        </Pressable>
        <Text style={s.title} numberOfLines={1}>{text.title}</Text>
        <Pressable onPress={reshuffle}>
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
          maximumValue={100}
          step={1}
          value={letters}
          onValueChange={(v: number) => change(v, words)}
        />
        <Text style={s.label}>Words shown: {words}%</Text>
        <Slider
          testID="words-slider"
          minimumValue={0}
          maximumValue={100}
          step={1}
          value={words}
          onValueChange={(v: number) => change(letters, v)}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: 48 },
  title: { flex: 1, textAlign: 'center', fontWeight: '600', fontSize: 16, marginHorizontal: 8 },
  link: { color: '#2563eb', fontSize: 16 },
  bodyBox: { flex: 1, paddingHorizontal: 16 },
  body: { fontSize: 20, lineHeight: 32, color: '#111' },
  hidden: { color: '#888' },
  peek: { color: '#2563eb' },
  sliders: { padding: 16, paddingBottom: 32, borderTopWidth: 1, borderColor: '#eee' },
  label: { marginTop: 8, fontSize: 14, color: '#444' },
});
