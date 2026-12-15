import { useEffect, useState } from "react";
import { Image, Pressable, View } from "react-native";
import { Text } from "react-native-paper";
import { getCurrencyFlagUri } from "../data/currencies";
import { ConversionHistoryItem, useHistoryStore } from "../store/historyStore";
import { converterStyles as styles } from "../styles/converterStyles";

interface HistorySectionProps {
  isDesktop: boolean;
}

export function HistorySection({ isDesktop }: HistorySectionProps) {
  const [history, setHistory] = useState<ConversionHistoryItem[]>(
    () => useHistoryStore.getState().history,
  );
  const deleteEntry = useHistoryStore((state) => state.deleteEntry);
  const clearHistory = useHistoryStore((state) => state.clearHistory);

  useEffect(() => {
    setHistory(useHistoryStore.getState().history);
    const unsubscribe = useHistoryStore.subscribe((state) => {
      setHistory(state.history);
    });
    return unsubscribe;
  }, []);

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <View style={styles.historyHeaderLeft}>
          <Text style={styles.sectionTitle}>History</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{history.length}</Text>
          </View>
        </View>

        {history.length > 0 ? (
          <Pressable onPress={clearHistory} style={styles.eraseAllButton}>
            <Text style={styles.eraseAllText}>Erase History</Text>
          </Pressable>
        ) : null}
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyHistoryCard}>
          <Text style={styles.emptyHistoryText}>No conversions yet..</Text>
        </View>
      ) : (
        <View style={styles.historyList}>
          {history.map((item) => (
            <View
              key={item.id}
              style={
                isDesktop ? styles.historyCardDesktop : styles.historyCardMobile
              }
            >
              <View style={styles.historyLeftCol}>
                <View style={styles.historyPairRow}>
                  <Image
                    source={{ uri: getCurrencyFlagUri(item.fromCurrency) }}
                    style={styles.historyFlag}
                  />
                  <Text style={styles.historyAmountText}>
                    {item.amount} {item.fromCurrency}
                  </Text>
                  <Text style={styles.historyArrowText}>=</Text>
                  <Image
                    source={{ uri: getCurrencyFlagUri(item.toCurrency) }}
                    style={styles.historyFlag}
                  />
                  <Text style={styles.historyAmountText}>
                    {item.converted} {item.toCurrency}
                  </Text>
                </View>
                {!isDesktop ? (
                  <Text style={styles.historyTimestamp}>{item.timestamp}</Text>
                ) : null}
              </View>

              <View style={styles.historyRightDesktop}>
                {isDesktop ? (
                  <Text style={styles.historyTimestamp}>{item.timestamp}</Text>
                ) : null}
                <Pressable
                  onPress={() => deleteEntry(item.id)}
                  style={styles.deleteEntryButton}
                >
                  <Text style={styles.deleteEntryText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
