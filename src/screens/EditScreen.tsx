import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Theme } from '../theme';

type Props = {
  initial?: { title: string; body: string };
  onSave: (title: string, body: string) => void;
  onCancel: () => void;
};

export function EditScreen({ initial, onSave, onCancel }: Props) {
  const theme = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const canSave = body.trim().length > 0;
  return (
    <SafeAreaView style={s.c}>
      <KeyboardAvoidingView style={s.c} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.row}>
          <Pressable onPress={onCancel} style={s.btn}><Text style={s.link}>Cancel</Text></Pressable>
          <Pressable disabled={!canSave} onPress={() => onSave(title.trim() || 'Untitled', body)} style={s.btn}>
            <Text style={[s.link, !canSave && s.off]}>Save</Text>
          </Pressable>
        </View>
        <TextInput
          style={s.input}
          placeholder="Title"
          placeholderTextColor={theme.muted}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={[s.input, s.body]}
          placeholder="Paste or type the text to memorize"
          placeholderTextColor={theme.muted}
          value={body}
          onChangeText={setBody}
          multiline
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  c: { flex: 1, backgroundColor: t.bg, paddingHorizontal: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btn: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  input: { backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: 10, padding: 14, fontSize: 16, color: t.text, marginBottom: 12 },
  body: { flex: 1, textAlignVertical: 'top', fontFamily: 'serif', fontSize: 18, lineHeight: 28 },
  link: { color: t.accent, fontSize: 17, fontWeight: '500' },
  off: { color: t.muted },
});
