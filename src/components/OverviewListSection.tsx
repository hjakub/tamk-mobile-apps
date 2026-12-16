import { ActivityIndicator, Image, View } from "react-native";
import { Text } from "react-native-paper";
import { getCurrencyFlagUri } from "../data/currencies";
import { overviewStyles as styles } from "../styles/overviewStyles";

export interface OverviewRateRow {
  code: string;
  name: string;
  convertedAmount: string;
}

interface OverviewListSectionProps {
  rows: OverviewRateRow[];
  loading: boolean;
}

export function OverviewListSection({
  rows,
  loading,
}: OverviewListSectionProps) {
  return (
    <>
      <View style={styles.headerRow}>
        {loading ? <ActivityIndicator color="#F8FAFC" size="small" /> : null}
      </View>

      {rows.length === 0 && !loading ? (
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>No rates available.</Text>
        </View>
      ) : (
        <View style={styles.ratesList}>
          {rows.map((item) => (
            <View key={item.code} style={styles.rateCard}>
              <View style={styles.rateLeftGroup}>
                <Image
                  source={{ uri: getCurrencyFlagUri(item.code) }}
                  style={styles.rateFlag}
                />
                <Text style={styles.rateCode}>{item.code}</Text>
                <Text style={styles.rateName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
              <Text style={styles.rateValue}>{item.convertedAmount}</Text>
            </View>
          ))}
        </View>
      )}
    </>
  );
}
