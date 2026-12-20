import { useState } from 'react';
import { ScrollView, Text, TextInput, View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';


const EVENTS = [
  { id: 1, title: 'Festiwal pizzy', date: '31-12-2026', price: 0, category: 'jedzenie' },
  { id: 2, title: 'Koncert', date: '31-12-2026', price: 100, category: 'muzyka' },
];

type Event = (typeof EVENTS)[number];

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

  const found = EVENTS.filter((e) => e.title.toLowerCase().includes(query.toLowerCase()));
  const upcoming = [...found].sort((a, b) => a.date.localeCompare(b.date));
  const free = found.filter((e) => e.price === 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Cześć!</Text>
      <Text>Miasto: Kielce</Text>

      <TextInput
        style={styles.search}
        placeholder="Szukaj wydarzeń..."
        value={query}
        onChangeText={setQuery}
      />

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
  header: { fontSize: 24, fontWeight: 'bold' },
  search: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 10, marginVertical: 12 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  card: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  cardTitle: { fontWeight: 'bold' },
  mapPlaceholder: { height: 150, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});