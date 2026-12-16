import { useMemo } from "react";
import { View } from "react-native";
import { Text } from "react-native-paper";
import { formatDateDDMMYYYY } from "../data/formatDate";
import { trendStyles as styles } from "../styles/trendStyles";

export interface TrendTimePoint {
  date: string;
  rate: number;
}

interface TrendGraphSectionProps {
  fromCurrency: string;
  toCurrency: string;
  series: TrendTimePoint[];
  bars: TrendTimePoint[];
  loading: boolean;
  errorMsg: string | null;
}

export function TrendGraphSection({
  fromCurrency,
  toCurrency,
  series,
  bars,
  loading,
  errorMsg,
}: TrendGraphSectionProps) {
  const stats = useMemo(() => {
    if (series.length === 0) return null;
    const first = series[0].rate;
    const last = series[series.length - 1].rate;
    let min = series[0].rate;
    let max = series[0].rate;
    for (const pt of series) {
      if (pt.rate < min) min = pt.rate;
      if (pt.rate > max) max = pt.rate;
    }
    const diff = last - first;
    const pct = first !== 0 ? (diff / first) * 100 : 0;
    return {
      first,
      last,
      min,
      max,
      diff,
      pct,
      startDate: formatDateDDMMYYYY(series[0].date),
      endDate: formatDateDDMMYYYY(series[series.length - 1].date),
    };
  }, [series]);

  const minMaxSpan = useMemo(() => {
    if (!stats) return { min: 0, span: 1 };
    const span = stats.max - stats.min;
    return {
      min: stats.min,
      span: span > 0 ? span : 1,
    };
  }, [stats]);

  const deltaStyle =
    !stats || stats.diff === 0
      ? styles.deltaNeutral
      : stats.diff > 0
        ? styles.deltaPositive
        : styles.deltaNegative;

  if (stats && bars.length > 0) {
    return (
      <View style={styles.chartCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.latestRateText}>
            1 {fromCurrency} = {stats.last.toFixed(4)} {toCurrency}
          </Text>
          <Text style={deltaStyle}>
            {stats.diff >= 0 ? "+" : ""}
            {stats.diff.toFixed(4)} ({stats.pct >= 0 ? "+" : ""}
            {stats.pct.toFixed(2)}%)
          </Text>
        </View>

        <View style={styles.barsContainer}>
          {bars.map((pt) => {
            const normalized = (pt.rate - minMaxSpan.min) / minMaxSpan.span;
            const heightPct = Math.max(8, Math.round(normalized * 92 + 8));
            return (
              <View key={pt.date} style={styles.barColumn}>
                <View style={[styles.barFill, { height: `${heightPct}%` }]} />
              </View>
            );
          })}
        </View>

        <View style={styles.axisLabelsRow}>
          <Text style={styles.axisLabelText}>{stats.startDate}</Text>
          <Text style={styles.axisLabelText}>{stats.endDate}</Text>
        </View>

        <View style={styles.metaStatsRow}>
          <Text style={styles.metaStatText}>Low: {stats.min.toFixed(4)}</Text>
          <Text style={styles.metaStatText}>High: {stats.max.toFixed(4)}</Text>
        </View>
      </View>
    );
  }

  if (!loading && !errorMsg) {
    return (
      <View style={styles.statusCard}>
        <Text style={styles.statusText}>No trend data available.</Text>
      </View>
    );
  }

  return null;
}
