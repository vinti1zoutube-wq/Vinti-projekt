import React, { useState, useRef, useEffect } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity,
  StyleSheet, BackHandler, Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

// Z textu udělá adresu: pokud vypadá jako web, otevře ho, jinak hledá na Googlu
function toUrl(v) {
  v = v.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(v)) return 'https://' + v;
  return 'https://www.google.com/search?q=' + encodeURIComponent(v);
}

const SHORTCUTS = [
  ['Google', 'https://www.google.com'],
  ['YouTube', 'https://m.youtube.com'],
  ['Seznam', 'https://www.seznam.cz'],
  ['Wikipedia', 'https://cs.wikipedia.org'],
];

function Browser({ onClose }) {
  const web = useRef(null);
  const [url, setUrl] = useState('https://www.google.com');
  const [input, setInput] = useState('');
  const [canBack, setCanBack] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canBack) web.current?.goBack(); else onClose();
      return true;
    });
    return () => sub.remove();
  }, [canBack]);

  const go = () => { const u = toUrl(input); if (u) setUrl(u); };

  // Všechno zůstane uvnitř appky: odkazy typu intent://, youtube://, market:// se zablokují,
  // takže tě to nikdy nehodí do aplikace Google, YouTube ani do Chromu.
  const allow = (req) => /^(https?:|about:|data:|blob:)/i.test(req.url);

  return (
    <SafeAreaView style={s.browser}>
      <View style={s.bar}>
        <TouchableOpacity onPress={onClose}><Text style={s.barBtn}>✕</Text></TouchableOpacity>
        <TextInput
          style={s.urlInput}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={go}
          placeholder="Hledat nebo zadat adresu"
          placeholderTextColor="#888"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
        />
        <TouchableOpacity onPress={() => web.current?.goBack()} disabled={!canBack}>
          <Text style={[s.barBtn, !canBack && { opacity: 0.3 }]}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => web.current?.reload()}><Text style={s.barBtn}>⟳</Text></TouchableOpacity>
      </View>
      <View style={s.chips}>
        {SHORTCUTS.map(([name, u]) => (
          <TouchableOpacity key={name} style={s.chip} onPress={() => setUrl(u)}>
            <Text style={s.chipText}>{name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <WebView
        ref={web}
        source={{ uri: url }}
        style={{ flex: 1 }}
        onShouldStartLoadWithRequest={allow}
        onNavigationStateChange={(n) => { setCanBack(n.canGoBack); setInput(n.url); }}
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
      />
    </SafeAreaView>
  );
}

export default function App() {
  const [screen, setScreen] = useState('home'); // home | store | google
  const [installed, setInstalled] = useState(false);
  const [progress, setProgress] = useState(null);

  const download = () => {
    if (installed) return setScreen('google');
    let p = 0; setProgress(0);
    const t = setInterval(() => {
      p += 20; setProgress(p);
      if (p >= 100) { clearInterval(t); setProgress(null); setInstalled(true); }
    }, 300);
  };

  if (screen === 'google') return <><StatusBar style="light" /><Browser onClose={() => setScreen('home')} /></>;

  if (screen === 'store') {
    return (
      <SafeAreaView style={s.store}>
        <StatusBar style="light" />
        <View style={s.top}>
          <TouchableOpacity onPress={() => setScreen('home')}><Text style={s.back}>←</Text></TouchableOpacity>
          <Text style={s.h2}>Obchod</Text>
        </View>
        <View style={s.row}>
          <View style={s.ico}><Text style={s.g}>G</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>Google</Text>
            <Text style={s.muted}>{installed ? 'Nainstalováno' : 'Vyhledávání a prohlížeč'}</Text>
          </View>
          <TouchableOpacity style={s.btn} onPress={download} disabled={progress !== null}>
            <Text style={s.btnText}>{progress !== null ? progress + ' %' : installed ? 'Otevřít' : 'Stáhnout'}</Text>
          </TouchableOpacity>
        </View>
        <View style={[s.row, { opacity: 0.5 }]}>
          <View style={s.ico}><Text style={s.g}>＋</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>Další aplikace</Text>
            <Text style={s.muted}>Zatím nejsou k dispozici</Text>
          </View>
          <View style={[s.btn, { backgroundColor: '#333' }]}><Text style={[s.btnText, { color: '#888' }]}>Brzy</Text></View>
        </View>
        <Text style={s.note}>Zatím jde stáhnout jen Google.</Text>
      </SafeAreaView>
    );
  }

  const now = new Date();
  const date = now.toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'numeric' });
  return (
    <SafeAreaView style={s.home}>
      <StatusBar style="light" />
      <View style={s.widget}>
        <Text style={s.date}>{date}</Text>
        <View style={s.weather}><Text>☁️</Text><Text style={s.temp}>-4°C</Text></View>
      </View>
      <View style={s.apps}>
        <TouchableOpacity style={s.app} onPress={() => setScreen('store')}>
          <View style={s.ico}><Text style={{ fontSize: 30 }}>🛍️</Text></View>
          <Text style={s.label}>Obchod</Text>
        </TouchableOpacity>
        {installed && (
          <TouchableOpacity style={s.app} onPress={() => setScreen('google')}>
            <View style={s.ico}><Text style={s.g}>G</Text></View>
            <Text style={s.label}>Google</Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={{ flex: 1 }} />
      <TouchableOpacity style={s.search} onPress={() => setScreen(installed ? 'google' : 'store')}>
        <Text style={s.g2}>G</Text>
        <Text style={s.muted}>Hledat</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  home: { flex: 1, backgroundColor: '#1a1226', padding: 16 },
  widget: { marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(30,30,30,0.85)', borderRadius: 40, paddingVertical: 20, paddingLeft: 30, paddingRight: 18 },
  date: { color: '#fff', fontSize: 24 },
  weather: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#7a2f2f', alignItems: 'center', justifyContent: 'center' },
  temp: { color: '#fff', fontSize: 22, fontWeight: '700' },
  apps: { flexDirection: 'row', gap: 24, marginTop: 64, marginLeft: 8 },
  app: { alignItems: 'center', width: 76 },
  ico: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  g: { fontSize: 32, fontWeight: '700', color: '#4285f4' },
  label: { color: '#fff', marginTop: 6, fontSize: 13 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(30,30,30,0.85)', borderRadius: 40, paddingVertical: 14, paddingHorizontal: 20, marginBottom: 16 },
  g2: { fontSize: 22, fontWeight: '700', color: '#4285f4' },
  muted: { color: '#a3a3a3' },
  store: { flex: 1, backgroundColor: '#1f1f1f', padding: 16 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  back: { color: '#fff', fontSize: 26 },
  h2: { color: '#fff', fontSize: 22, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  name: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btn: { backgroundColor: '#8ab4f8', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 18, minWidth: 96, alignItems: 'center' },
  btnText: { color: '#111', fontWeight: '600' },
  note: { color: '#a3a3a3', textAlign: 'center', marginTop: 24 },
  browser: { flex: 1, backgroundColor: '#1f1f1f', paddingTop: Platform.OS === 'android' ? 28 : 0 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8 },
  barBtn: { color: '#fff', fontSize: 22, paddingHorizontal: 6 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 8, paddingBottom: 8 },
  chip: { backgroundColor: '#2b2b2b', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { color: '#fff', fontSize: 13 },
  urlInput: { flex: 1, height: 40, borderRadius: 20, backgroundColor: '#2b2b2b', color: '#fff', paddingHorizontal: 16 },
});
