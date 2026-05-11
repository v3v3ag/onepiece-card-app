import { FlatList, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type Card = {
  id: string;
  name: string;
  cost: number;
  power: number;
  color: string;
  rarity: string;
};

const sampleCards: Card[] = [
  { id: 'OP01-001', name: 'Monkey.D.Luffy', cost: 5, power: 6000, color: 'Red', rarity: 'SR' },
  { id: 'OP01-016', name: 'Nami', cost: 1, power: 1000, color: 'Red', rarity: 'R' },
  { id: 'OP01-025', name: 'Roronoa Zoro', cost: 3, power: 5000, color: 'Red', rarity: 'UC' },
  { id: 'OP02-031', name: 'Trafalgar Law', cost: 4, power: 5000, color: 'Green', rarity: 'SR' },
  { id: 'OP02-041', name: 'Eustass Captain Kid', cost: 8, power: 8000, color: 'Green', rarity: 'SEC' },
  { id: 'OP03-057', name: 'Portgas.D.Ace', cost: 7, power: 7000, color: 'Red', rarity: 'SR' },
  { id: 'OP03-077', name: 'Sabo', cost: 5, power: 6000, color: 'Black', rarity: 'R' },
  { id: 'OP04-083', name: 'Kaido', cost: 10, power: 12000, color: 'Purple', rarity: 'SEC' },
  { id: 'OP04-100', name: 'Yamato', cost: 5, power: 6000, color: 'Yellow', rarity: 'SR' },
  { id: 'OP05-032', name: 'Boa Hancock', cost: 4, power: 5000, color: 'Blue', rarity: 'R' },
];

export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">One Piece Cards</ThemedText>
      <ThemedText style={styles.subtitle}>샘플 카드 목록</ThemedText>

      <FlatList
        data={sampleCards}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <View style={styles.cardItem}>
            <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
            <ThemedText style={styles.cardId}>{item.id}</ThemedText>
            <ThemedText>Color: {item.color}</ThemedText>
            <ThemedText>Cost: {item.cost}</ThemedText>
            <ThemedText>Power: {item.power}</ThemedText>
            <ThemedText>Rarity: {item.rarity}</ThemedText>
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 56,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 24,
  },
  row: {
    gap: 8,
  },
  cardItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    minHeight: 140,
  },
  cardId: {
    opacity: 0.7,
    marginBottom: 8,
  },
});
