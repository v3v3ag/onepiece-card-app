import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import cardData from '@/data/cards.json';

const PLACEHOLDER_IMAGE = require('@/assets/images/icon.png');

type CardEntry = {
  id: string;
  uri: string;
};

function cardImageUrl(cardId: string): string {
  return `${cardData.imageBase}/${cardId}.png`;
}

function CardThumbnail({ uri }: { uri: string }) {
  const [errored, setErrored] = useState(false);
  return (
    <Image
      source={errored ? PLACEHOLDER_IMAGE : { uri }}
      style={styles.cardImage}
      contentFit="cover"
      onError={() => setErrored(true)}
    />
  );
}

export default function HomeScreen() {
  const [columnCount, setColumnCount] = useState(2);

  const cards = useMemo<CardEntry[]>(
    () => cardData.ids.map((id: string) => ({ id, uri: cardImageUrl(id) })),
    [],
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">원피스 카드</ThemedText>

      <View style={styles.columnSelector}>
        {[1, 2, 3, 4, 5].map((count) => (
          <Pressable
            key={count}
            style={[styles.columnButton, columnCount === count && styles.columnButtonActive]}
            onPress={() => setColumnCount(count)}>
            <ThemedText style={styles.columnButtonText}>{count}열</ThemedText>
          </Pressable>
        ))}
      </View>

      <FlatList
        key={`columns-${columnCount}`}
        data={cards}
        keyExtractor={(item) => item.id}
        numColumns={columnCount}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={columnCount > 1 ? styles.row : undefined}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={7}
        removeClippedSubviews
        renderItem={({ item }) => (
          <View style={styles.cardItem}>
            <CardThumbnail uri={item.uri} />
            <ThemedText type="defaultSemiBold" numberOfLines={1}>
              {item.id}
            </ThemedText>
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
  columnSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    marginBottom: 12,
  },
  columnButton: {
    borderWidth: 1,
    borderColor: '#bbb',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  columnButtonActive: {
    borderColor: '#5b8cff',
    backgroundColor: '#dce7ff',
  },
  columnButtonText: {
    fontSize: 12,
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
    padding: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    aspectRatio: 63 / 88,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#eee',
  },
});
