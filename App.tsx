import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView from 'react-native-maps';


// środek mapy dla każdego miasta
const CITY_COORDS: Record<string, { latitude: number; longitude: number }> = {
  Kielce: { latitude: 50.8703, longitude: 20.6275 },
  Kraków: { latitude: 50.0617, longitude: 19.9373 },
};
const CITIES = Object.keys(CITY_COORDS);
const PROFILE_OPTIONS = ['Zaloguj się', 'Ulubione', 'Ustawienia'];

const THEME_KEY = 'theme';
const THEMES = [
  { id: 'light', label: 'Jasny' },
  { id: 'dark', label: 'Ciemny' },
  { id: 'system', label: 'Systemowy' },
] as const;

type Theme = (typeof THEMES)[number]['id'];

const EVENTS = [
  { id: 1, title: 'Festiwal pizzy', date: '31-12-2026', price: 0, city: 'Kielce', category: 'jedzenie' },
  { id: 2, title: 'Koncert', date: '01-12-2027', price: 100, city: 'Kielce', category: 'muzyka' },
  { id: 3, title: 'Targi roślin', date: '10-09-2026', price: 20, city: 'Kielce', category: 'inne' },
];

type Event = (typeof EVENTS)[number];

const sortableDate = (date: string) => date.split('-').reverse().join('-');

// wydarzenie mija z końcem dnia
const isPast = (date: string) => new Date(`${sortableDate(date)}T23:59:59`) < new Date();

function Section({ title, events, styles }: { title: string; events: Event[]; styles: Styles }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {events.length === 0 && <Text style={styles.text}>Brak wydarzeń</Text>}
      {events.map((e) => (
        <View key={e.id} style={styles.card}>
          <Text style={styles.cardTitle}>{e.title}</Text>
          <Text style={styles.text}>
            {e.date} · {e.category} · {e.price === 0 ? 'Darmowe' : `${e.price} zł`}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState(CITIES[0]);
  const [cityListOpen, setCityListOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);
  const [screen, setScreen] = useState<'home' | 'profile' | 'settings' | 'map'>('home');
  const [theme, setTheme] = useState<Theme>('system');

 
  // kolor aplikacji
  const systemScheme = useColorScheme();
  const isDark = theme === 'system' ? systemScheme === 'dark' : theme === 'dark';
  const colors = isDark ? DARK : LIGHT;
  const styles = isDark ? darkStyles : lightStyles;

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((saved) => {
        const found = THEMES.find((t) => t.id === saved);
        if (found) setTheme(found.id);
      })
      .catch(console.warn);
  }, []);

  const changeTheme = (next: Theme) => {
    setTheme(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(console.warn);
  };

  const mapProps = {
    initialRegion: { ...CITY_COORDS[city], latitudeDelta: 0.08, longitudeDelta: 0.08 },
    userInterfaceStyle: isDark ? 'dark' : 'light',
  } as const;

  const goBack = () => setScreen(screen === 'settings' ? 'profile' : 'home');

  const found = EVENTS.filter(
    (e) =>
      !isPast(e.date) &&
      e.city === city &&
      (!onlyFree || e.price === 0) &&
      e.title.toLowerCase().includes(query.toLowerCase()),
  );
  const upcoming = [...found].sort((a, b) => sortableDate(a.date).localeCompare(sortableDate(b.date)));
  const free = found.filter((e) => e.price === 0);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.header}>Cześć!</Text>
        <Pressable
          style={styles.profileButton}
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => setScreen('profile')}
        >
          <View style={styles.avatarHead} />
          <View style={styles.avatarBody} />
        </Pressable>
      </View>

      <Modal visible={screen !== 'home'} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={goBack}>
        <View style={[styles.page, styles.container]}>
          {screen === 'map' && (
            <MapView style={StyleSheet.absoluteFill} {...mapProps} zoomControlEnabled mapPadding={{ top: 0, right: 0, bottom: 40, left: 0 }} />
          )}
          <Pressable style={styles.button} accessibilityRole="button" onPress={goBack}>
            <Text style={styles.text}>← Wróć</Text>
          </Pressable>

          {screen === 'profile' && (
            <View style={styles.section}>
              {PROFILE_OPTIONS.map((label) => (
                <Pressable
                  key={label}
                  style={styles.profileOption}
                  accessibilityRole="button"
                  onPress={label === 'Ustawienia' ? () => setScreen('settings') : undefined}
                >
                  <Text style={styles.cardTitle}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {screen === 'settings' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tryb</Text>
              <View style={styles.cityBox}>
                {THEMES.map((t, index) => (
                  <Pressable
                    key={t.id}
                    style={[styles.option, index === 0 && { borderTopWidth: 0 }]}
                    accessibilityRole="radio"
                    aria-checked={t.id === theme}
                    onPress={() => changeTheme(t.id)}
                  >
                    <Text style={styles.cityName}>{t.label}</Text>
                    {t.id === theme && <Text style={styles.text}>✓</Text>}
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </Modal>

      <View style={styles.cityBox}>
        <Pressable
          style={styles.cityHeader}
          accessibilityRole="button"
          aria-expanded={cityListOpen}
          onPress={() => setCityListOpen((open) => !open)}
        >
          <View style={styles.pin}>
            <View style={styles.pinDot} />
          </View>
          <View style={styles.cityText}>
            <Text style={styles.cityLabel}>Lokalizacja</Text>
            <Text style={styles.cityName}>{city}</Text>
          </View>
          <View style={[styles.chevron, cityListOpen && styles.chevronUp]} />
        </Pressable>
        {cityListOpen &&
          CITIES.map((c) => (
            <Pressable
              key={c}
              style={styles.option}
              accessibilityRole="button"
              aria-selected={c === city}
              onPress={() => {
                setCity(c);
                setCityListOpen(false);
              }}
            >
              <Text style={styles.cityName}>{c}</Text>
              {c === city && <Text style={styles.text}>✓</Text>}
            </Pressable>
          ))}
      </View>

      <TextInput
        style={styles.search}
        placeholder="Szukaj wydarzeń..."
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
      />

      <Pressable
        style={styles.button}
        accessibilityRole="button"
        aria-expanded={filtersOpen}
        onPress={() => setFiltersOpen((open) => !open)}
      >
        <Text style={styles.text}>Filtry{onlyFree ? ' (1)' : ''} {filtersOpen ? '▲' : '▼'}</Text>
      </Pressable>
      {filtersOpen && (
        <View style={[styles.panel, styles.filterRow]}>
          <Text style={styles.text}>Tylko darmowe</Text>
          <Switch value={onlyFree} onValueChange={setOnlyFree} accessibilityLabel="Tylko darmowe" />
        </View>
      )}

      <Section title="Polecane" events={found} styles={styles} />
      <Section title="Zbliżające się" events={upcoming} styles={styles} />
      <Section title="Darmowe" events={free} styles={styles} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mapa</Text>
        <Pressable
          style={styles.mapBox}
          accessibilityRole="button"
          accessibilityLabel="Otwórz mapę na całym ekranie"
          onPress={() => setScreen('map')}
        >
          {/* pointerEvents="none": podgląd nie przejmuje dotyku, więc kliknięcie trafia w przycisk */}
          <View style={styles.map} pointerEvents="none">
            {/* key: zmiana miasta albo trybu tworzy mapę od nowa, bo na Androidzie działająca mapa ich nie podmienia */}
            <MapView key={`${city}-${isDark}`} style={styles.map} {...mapProps} />
          </View>
        </Pressable>
      </View>

      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ScrollView>
  );
}

const LIGHT = { background: '#fff', text: '#222', muted: '#666', border: '#999', borderLight: '#ccc', line: '#eee' };
const DARK = { background: '#121212', text: '#f2f2f2', muted: '#aaa', border: '#777', borderLight: '#444', line: '#2a2a2a' };

const createStyles = (c: typeof LIGHT) => StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  text: { color: c.text },
  container: { padding: 16, paddingTop: 60 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  header: { color: c.text, fontSize: 24, fontWeight: 'bold' },
  profileButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', gap: 3 },
  avatarHead: { width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: c.text },
  avatarBody: { width: 24, height: 11, borderTopLeftRadius: 11, borderTopRightRadius: 11, borderWidth: 2, borderBottomWidth: 0, borderColor: c.text },
  profileOption: { minHeight: 48, justifyContent: 'center', borderWidth: 1, borderColor: c.borderLight, borderRadius: 8, paddingHorizontal: 12, marginBottom: 8 },
  search: { color: c.text, borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 10, marginVertical: 12 },
  button: { backgroundColor: c.background, alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: c.border, borderRadius: 8, paddingHorizontal: 12 },
  panel: { borderWidth: 1, borderColor: c.borderLight, borderRadius: 8, paddingHorizontal: 12, marginTop: 8 },
  cityBox: { borderWidth: 1, borderColor: c.border, borderRadius: 8 },
  cityHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 14 },
  cityText: { flex: 1 },
  cityLabel: { fontSize: 12, color: c.muted },
  cityName: { color: c.text, fontSize: 16, fontWeight: '600' },
  pin: { width: 18, height: 18, borderWidth: 2, borderColor: c.text, borderRadius: 9, borderBottomRightRadius: 0, transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center' },
  pinDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: c.text },
  chevron: { width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: c.text, marginTop: -5, transform: [{ rotate: '45deg' }] },
  chevronUp: { marginTop: 5, transform: [{ rotate: '225deg' }] },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: c.line },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  section: { marginTop: 16 },
  sectionTitle: { color: c.text, fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  card: { borderWidth: 1, borderColor: c.borderLight, borderRadius: 8, padding: 10, marginBottom: 8 },
  cardTitle: { color: c.text, fontWeight: 'bold' },
  mapBox: { height: 300, borderWidth: 1, borderColor: c.borderLight, borderRadius: 8, overflow: 'hidden' },
  map: { flex: 1 },
});

const lightStyles = createStyles(LIGHT);
const darkStyles = createStyles(DARK);
type Styles = typeof lightStyles;
