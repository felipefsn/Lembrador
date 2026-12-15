import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Platform, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { TextStore, StoredText } from './src/core/store';
import { ListScreen } from './src/screens/ListScreen';
import { EditScreen } from './src/screens/EditScreen';
import { PracticeScreen } from './src/screens/PracticeScreen';
import { ThemeProvider } from './src/ThemeContext';
import { PrefStore, Preference, nextPreference, resolveScheme, themes } from './src/theme';

type View = { name: 'list' } | { name: 'add' } | { name: 'edit'; id: string } | { name: 'practice'; id: string };

function confirmDelete(title: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`Delete "${title}"?`));
  return new Promise((resolve) =>
    Alert.alert(`Delete "${title}"?`, 'This text and its saved sliders will be removed.', [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) }),
  );
}

export default function App() {
  const store = useMemo(() => new TextStore(AsyncStorage), []);
  const prefs = useMemo(() => new PrefStore(AsyncStorage), []);
  const system = useColorScheme();
  const [pref, setPref] = useState<Preference>('system');
  const [texts, setTexts] = useState<StoredText[]>([]);
  const [view, setView] = useState<View>({ name: 'list' });

  const theme = themes[resolveScheme(pref, system)];
  const reload = useCallback(async () => setTexts(await store.list()), [store]);
  useEffect(() => { reload(); prefs.get().then(setPref); }, [reload, prefs]);

  const toggleTheme = () => {
    const n = nextPreference(pref);
    setPref(n);
    prefs.set(n);
  };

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
        themePref={pref}
        onToggleTheme={toggleTheme}
        onAdd={() => setView({ name: 'add' })}
        onOpen={(t) => setView({ name: 'practice', id: t.id })}
        onEdit={(t) => setView({ name: 'edit', id: t.id })}
        onDelete={async (t) => { if (await confirmDelete(t.title)) { await store.remove(t.id); await reload(); } }}
      />
    );
  }
  return (
    <SafeAreaProvider>
      <ThemeProvider value={theme}>
        {screen}
        <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
