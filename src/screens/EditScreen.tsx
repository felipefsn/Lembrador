import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type Props = {
  initial?: { title: string; body: string };
  onSave: (title: string, body: string) => void;
  onCancel: () => void;
};

export function EditScreen({ initial, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const canSave = body.trim().length > 0;
  return (
    <View style={s.c}>
      <TextInput style={s.input} placeholder="Title" value={title} onChangeText={setTitle} />
      <TextInput
        style={[s.input, s.body]}
        placeholder="Paste or type the text to memorize"
        value={body}
        onChangeText={setBody}
        multiline
      />
      <View style={s.row}>
        <Pressable onPress={onCancel}><Text style={s.link}>Cancel</Text></Pressable>
        <Pressable disabled={!canSave} onPress={() => onSave(title.trim() || 'Untitled', body)}>
          <Text style={[s.link, !canSave && s.off]}>Save</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, padding: 16, paddingTop: 48, backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12 },
  body: { flex: 1, textAlignVertical: 'top' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 16 },
  link: { color: '#2563eb', fontSize: 18 },
  off: { color: '#aaa' },
});
