import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';


const CITIES = ['Kielce'];

const EVENTS = [
  { id: 1, title: 'Festiwal pizzy', date: '31-12-2026', price: 0, city: 'Kielce', category: 'jedzenie' },
  { id: 2, title: 'Koncert', date: '01-12-2027', price: 100, city: 'Kielce', category: 'muzyka' },
  { id: 3, title: 'Targi roślin', date: '10-09-2026', price: 20, city: 'Kielce', category: 'inne '}
];

type Event = (typeof EVENTS)[number];

const sortableDate = (date: string) => date.split('-').reverse().join('-');

// Wydarzenie mija dopiero z końcem swojego dnia (czas lokalny telefonu)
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
      <Text style={styles.header}>Cześć!</Text>

      <Pressable
        style={styles.button}
        accessibilityRole="button"
        aria-expanded={cityListOpen}
        onPress={() => setCityListOpen((open) => !open)}
      >
        <Text>Miasto: {city} {cityListOpen ? '▲' : '▼'}</Text>
      </Pressable>
      {cityListOpen && (
        <View style={styles.panel}>
          {CITIES.map((c) => (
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
              <Text>{c === city ? `✓ ${c}` : c}</Text>
            </Pressable>
          ))}
        </View>
      )}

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
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  search: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 10, marginVertical: 12 },
  button: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: '#999', borderRadius: 8, paddingHorizontal: 12 },
  panel: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, paddingHorizontal: 12, marginTop: 8 },
  option: { minHeight: 44, justifyContent: 'center' },
  filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  cardTitle: { fontWeight: 'bold' },
  mapPlaceholder: { height: 150, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});