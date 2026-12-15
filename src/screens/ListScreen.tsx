import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StoredText } from '../core/store';
import { useTheme } from '../ThemeContext';
import { Preference, Theme } from '../theme';

type Props = {
  texts: StoredText[];
  themePref: Preference;
  onToggleTheme: () => void;
  onOpen: (t: StoredText) => void;
  onEdit: (t: StoredText) => void;
  onDelete: (t: StoredText) => void;
  onAdd: () => void;
};

const THEME_LABEL: Record<Preference, string> = { system: 'Auto', light: 'Light', dark: 'Dark' };

export function ListScreen({ texts, themePref, onToggleTheme, onOpen, onEdit, onDelete, onAdd }: Props) {
  const theme = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  return (
    <SafeAreaView style={s.c}>
      <View style={s.header}>
        <Text style={s.h1}>Lembrador</Text>
        <Pressable onPress={onToggleTheme} style={s.btn} accessibilityLabel="Change theme">
          <Text style={s.muted}>Theme: {THEME_LABEL[themePref]}</Text>
        </Pressable>
      </View>

      {texts.length === 0 ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyTitle}>Nothing to memorize yet</Text>
          <Text style={s.muted}>Add a poem, speech or verse, then hide more of it each time you practice.</Text>
          <Pressable style={s.cta} onPress={onAdd}><Text style={s.ctaText}>Add text</Text></Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={texts}
            keyExtractor={(t) => t.id}
            contentContainerStyle={{ paddingHorizontal: 16 }}
            renderItem={({ item }) => (
              <View style={s.item}>
                <Pressable style={s.main} onPress={() => onOpen(item)}>
                  <Text style={s.title} numberOfLines={1}>{item.title}</Text>
                  <Text style={s.muted}>Letters {item.lettersShown}% · Words {item.wordsShown}% shown</Text>
                </Pressable>
                <Pressable style={s.btn} onPress={() => onEdit(item)}><Text style={s.act}>Edit</Text></Pressable>
                <Pressable style={s.btn} onPress={() => onDelete(item)}><Text style={s.del}>Delete</Text></Pressable>
              </View>
            )}
          />
          <Pressable style={[s.cta, s.fab]} onPress={onAdd}><Text style={s.ctaText}>Add text</Text></Pressable>
        </>
      )}
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  c: { flex: 1, backgroundColor: t.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  h1: { fontSize: 28, fontWeight: '700', color: t.text, letterSpacing: -0.5 },
  muted: { color: t.muted, fontSize: 14 },
  btn: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: 14, marginBottom: 10, paddingLeft: 16, paddingRight: 6 },
  main: { flex: 1, paddingVertical: 14, gap: 2 },
  title: { fontSize: 18, fontWeight: '600', color: t.text },
  act: { color: t.accent, fontSize: 15 },
  del: { color: t.danger, fontSize: 15 },
  emptyBox: { flex: 1, justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontSize: 22, fontWeight: '600', color: t.text },
  cta: { backgroundColor: t.accent, borderRadius: 12, minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, marginTop: 12 },
  ctaText: { color: t.onAccent, fontSize: 16, fontWeight: '600' },
  fab: { marginHorizontal: 16, marginBottom: 12 },
});
