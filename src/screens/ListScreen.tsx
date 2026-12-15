import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { StoredText } from '../core/store';

type Props = {
  texts: StoredText[];
  onOpen: (t: StoredText) => void;
  onEdit: (t: StoredText) => void;
  onDelete: (t: StoredText) => void;
  onAdd: () => void;
};

export function ListScreen({ texts, onOpen, onEdit, onDelete, onAdd }: Props) {
  return (
    <View style={s.c}>
      <View style={s.header}>
        <Text style={s.h1}>Lembrador</Text>
        <Pressable onPress={onAdd}><Text style={s.link}>+ Add text</Text></Pressable>
      </View>
      {texts.length === 0 && <Text style={s.empty}>No texts yet. Add one to start memorizing.</Text>}
      <FlatList
        data={texts}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => (
          <Pressable style={s.item} onPress={() => onOpen(item)}>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>{item.title}</Text>
              <Text style={s.sub}>Letters {item.lettersShown}% · Words {item.wordsShown}%</Text>
            </View>
            <Pressable onPress={() => onEdit(item)}><Text style={s.act}>Edit</Text></Pressable>
            <Pressable onPress={() => onDelete(item)}><Text style={[s.act, s.del]}>Delete</Text></Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 48 },
  h1: { fontSize: 24, fontWeight: '700' },
  link: { color: '#2563eb', fontSize: 16 },
  empty: { padding: 16, color: '#666' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 16, borderTopWidth: 1, borderColor: '#eee', gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  sub: { color: '#666', marginTop: 2 },
  act: { color: '#2563eb', padding: 4 },
  del: { color: '#dc2626' },
});
