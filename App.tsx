import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';


const CITIES = ['Kielce', 'Kraków'];
const PROFILE_OPTIONS = ['Zaloguj się', 'Ulubione', 'Ustawienia'];

const EVENTS = [
  { id: 1, title: 'Festiwal pizzy', date: '31-12-2026', price: 0, city: 'Kielce', category: 'jedzenie' },
  { id: 2, title: 'Koncert', date: '01-12-2027', price: 100, city: 'Kielce', category: 'muzyka' },
  { id: 3, title: 'Targi roślin', date: '10-09-2026', price: 20, city: 'Kielce', category: 'inne '}
];

type Event = (typeof EVENTS)[number];

const sortableDate = (date: string) => date.split('-').reverse().join('-');

// wydarzenie mija z końcem dnia
const isPast = (date: string) => new Date(`${sortableDate(date)}T23:59:59`) < new Date();

function Section({ title, events }: { title: string; events: Event[] }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {events.length === 0 && <Text>Brak wydarzeń</Text>}
      {events.map((e) => (
        <View key={e.id} style={styles.card}>
          <Text style={styles.cardTitle}>{e.title}</Text>
          <Text>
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
  const [profileOpen, setProfileOpen] = useState(false);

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
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.header}>Cześć!</Text>
        <Pressable
          style={styles.profileButton}
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => setProfileOpen(true)}
        >
          <View style={styles.avatarHead} />
          <View style={styles.avatarBody} />
        </Pressable>
      </View>

      <Modal visible={profileOpen} animationType="none" onRequestClose={() => setProfileOpen(false)}>
        <View style={styles.container}>
          <Pressable style={styles.button} accessibilityRole="button" onPress={() => setProfileOpen(false)}>
            <Text>← Wróć</Text>
          </Pressable>
          <View style={styles.section}>
            {PROFILE_OPTIONS.map((label) => (
              <Pressable key={label} style={styles.profileOption} accessibilityRole="button">
                <Text style={styles.cardTitle}>{label}</Text>
              </Pressable>
            ))}
          </View>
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
              {c === city && <Text>✓</Text>}
            </Pressable>
          ))}
      </View>

      <TextInput
        style={styles.search}
        placeholder="Szukaj wydarzeń..."
        value={query}
        onChangeText={setQuery}
      />

      <Pressable
        style={styles.button}
        accessibilityRole="button"
        aria-expanded={filtersOpen}
        onPress={() => setFiltersOpen((open) => !open)}
      >
        <Text>Filtry{onlyFree ? ' (1)' : ''} {filtersOpen ? '▲' : '▼'}</Text>
      </Pressable>
      {filtersOpen && (
        <View style={[styles.panel, styles.filterRow]}>
          <Text>Tylko darmowe</Text>
          <Switch value={onlyFree} onValueChange={setOnlyFree} accessibilityLabel="Tylko darmowe" />
        </View>
      )}

      <Section title="Polecane" events={found} />
      <Section title="Zbliżające się" events={upcoming} />
      <Section title="Darmowe" events={free} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mapa</Text>
        <View style={styles.mapPlaceholder}>
          <Text>mapa</Text>
        </View>
      </View>

      <StatusBar style="auto" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 60 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  header: { fontSize: 24, fontWeight: 'bold' },
  profileButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', gap: 3 },
  avatarHead: { width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: '#222' },
  avatarBody: { width: 24, height: 11, borderTopLeftRadius: 11, borderTopRightRadius: 11, borderWidth: 2, borderBottomWidth: 0, borderColor: '#222' },
  profileOption: { minHeight: 48, justifyContent: 'center', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, marginBottom: 8 },
  search: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 10, marginVertical: 12 },
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: '#999', borderRadius: 8, paddingHorizontal: 12 },
  panel: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, marginTop: 8 },
  cityBox: { borderWidth: 1, borderColor: '#999', borderRadius: 8 },
  cityHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 14 },
  cityText: { flex: 1 },
  cityLabel: { fontSize: 12, color: '#666' },
  cityName: { fontSize: 16, fontWeight: '600' },
  pin: { width: 18, height: 18, borderWidth: 2, borderColor: '#222', borderRadius: 9, borderBottomRightRadius: 0, transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center' },
  pinDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#222' },
  chevron: { width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: '#222', marginTop: -5, transform: [{ rotate: '45deg' }] },
  chevronUp: { marginTop: 5, transform: [{ rotate: '225deg' }] },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: '#eee' },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  cardTitle: { fontWeight: 'bold' },
  mapPlaceholder: { height: 150, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});