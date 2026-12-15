import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { TextStore, StoredText } from './src/core/store';
import { ListScreen } from './src/screens/ListScreen';
import { EditScreen } from './src/screens/EditScreen';
import { PracticeScreen } from './src/screens/PracticeScreen';

type View = { name: 'list' } | { name: 'add' } | { name: 'edit'; id: string } | { name: 'practice'; id: string };

export default function App() {
  const store = useMemo(() => new TextStore(AsyncStorage), []);
  const [texts, setTexts] = useState<StoredText[]>([]);
  const [view, setView] = useState<View>({ name: 'list' });

  const reload = useCallback(async () => setTexts(await store.list()), [store]);
  useEffect(() => { reload(); }, [reload]);

  const current = 'id' in view ? texts.find((t) => t.id === view.id) : undefined;
  const toList = async () => { await reload(); setView({ name: 'list' }); };

  let screen: React.ReactNode;
  if (view.name === 'add') {
    screen = <EditScreen onCancel={toList} onSave={async (t, b) => { await store.add(t, b); await toList(); }} />;
  } else if (view.name === 'edit' && current) {
    screen = <EditScreen initial={current} onCancel={toList} onSave={async (t, b) => { await store.update(current.id, { title: t, body: b }); await toList(); }} />;
  } else if (view.name === 'practice' && current) {
    screen = <PracticeScreen key={current.id} text={current} onBack={toList} onSaveSliders={(l, w) => store.saveSliders(current.id, l, w)} />;
  } else {
    screen = (
      <ListScreen
        texts={texts}
        onAdd={() => setView({ name: 'add' })}
        onOpen={(t) => setView({ name: 'practice', id: t.id })}
        onEdit={(t) => setView({ name: 'edit', id: t.id })}
        onDelete={async (t) => { await store.remove(t.id); await reload(); }}
      />
    );
  }
  return (<>{screen}<StatusBar style="auto" /></>);
}
