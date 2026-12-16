import { ActivityIndicator, Pressable, View } from "react-native";
import { Text } from "react-native-paper";
import { trendStyles as styles } from "../styles/trendStyles";
import { CurrencySelector } from "./CurrencySelector";

export type TrendRangeKey = "1M" | "6M" | "1Y" | "5Y" | "ALL";

export const TREND_RANGES: { key: TrendRangeKey; label: string }[] = [
  { key: "1M", label: "1M" },
  { key: "6M", label: "6M" },
  { key: "1Y", label: "1Y" },
  { key: "5Y", label: "5Y" },
  { key: "ALL", label: "All time" },
];

interface TrendControlsSectionProps {
  fromCurrency: string;
  toCurrency: string;
  onChangeFromCurrency: (code: string) => void;
  onChangeToCurrency: (code: string) => void;
  onSwap: () => void;
  range: TrendRangeKey;
  onChangeRange: (range: TrendRangeKey) => void;
  loading: boolean;
  errorMsg: string | null;
}

export function TrendControlsSection({
  fromCurrency,
  toCurrency,
  onChangeFromCurrency,
  onChangeToCurrency,
  onSwap,
  range,
  onChangeRange,
  loading,
  errorMsg,
}: TrendControlsSectionProps) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Rate trend</Text>
        {loading ? <ActivityIndicator color="#F8FAFC" size="small" /> : null}
      </View>

      <View style={styles.pairCard}>
        <View style={styles.selectorsRow}>
          <CurrencySelector
            value={fromCurrency}
            onChange={onChangeFromCurrency}
            excludedCode={toCurrency}
            disabled={loading}
            showFullName={false}
          />

          <Pressable
            onPress={onSwap}
            disabled={loading}
            style={styles.swapButton}
            accessibilityLabel="Swap currencies"
          >
            <Text style={styles.swapIconText}>⇄</Text>
          </Pressable>

          <CurrencySelector
            value={toCurrency}
            onChange={onChangeToCurrency}
            excludedCode={fromCurrency}
            disabled={loading}
            showFullName={false}
          />
        </View>

        <View style={styles.rangeRow}>
          {TREND_RANGES.map((r) => {
            const selected = r.key === range;
            return (
              <Pressable
                key={r.key}
                onPress={() => onChangeRange(r.key)}
                style={[styles.rangePill, selected && styles.rangePillActive]}
              >
                <Text
                  style={[
                    styles.rangePillText,
                    selected && styles.rangePillTextActive,
                  ]}
                >
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
      </View>
    </>
  );
}
