import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "react-native-paper";
import { BottomNavBar } from "../components/BottomNavBar";
import { CurrencySelector } from "../components/CurrencySelector";
import { trendStyles as styles } from "../styles/trendStyles";

type RangeKey = "1M" | "6M" | "1Y" | "5Y" | "ALL";

interface TimePoint {
  date: string;
  rate: number;
}

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "1M", label: "1M" },
  { key: "6M", label: "6M" },
  { key: "1Y", label: "1Y" },
  { key: "5Y", label: "5Y" },
  { key: "ALL", label: "All time" },
];

function formatIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getStartDateForRange(range: RangeKey): string {
  if (range === "ALL") {
    return "1999-01-01";
  }
  const now = new Date();
  const start = new Date(now);
  if (range === "1M") start.setMonth(start.getMonth() - 1);
  if (range === "6M") start.setMonth(start.getMonth() - 6);
  if (range === "1Y") start.setFullYear(start.getFullYear() - 1);
  if (range === "5Y") start.setFullYear(start.getFullYear() - 5);
  return formatIsoDate(start);
}

function downsamplePoints(points: TimePoint[], maxBars = 60): TimePoint[] {
  if (points.length <= maxBars) return points;
  const step = (points.length - 1) / (maxBars - 1);
  const sampled: TimePoint[] = [];
  for (let i = 0; i < maxBars; i++) {
    const idx = Math.min(points.length - 1, Math.round(i * step));
    sampled.push(points[idx]);
  }
  return sampled;
}

export function TrendScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [fromCurrency, setFromCurrency] = useState("EUR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [range, setRange] = useState<RangeKey>("6M");
  const [series, setSeries] = useState<TimePoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  useEffect(() => {
    if (fromCurrency === toCurrency) {
      setSeries([]);
      setErrorMsg("Choose two different currencies to compare.");
      return;
    }

    let active = true;
    const startDate = getStartDateForRange(range);

    async function fetchSeries() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const url = `https://api.frankfurter.dev/v1/${startDate}..?base=${encodeURIComponent(
          fromCurrency,
        )}&symbols=${encodeURIComponent(toCurrency)}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`API error (${response.status})`);
        }
        const data = await response.json();
        const rawRates = data?.rates;
        if (!active || !rawRates || typeof rawRates !== "object") {
          return;
        }

        const parsed: TimePoint[] = Object.keys(rawRates)
          .sort()
          .map((date) => ({
            date,
            rate: rawRates[date]?.[toCurrency],
          }))
          .filter((pt): pt is TimePoint => typeof pt.rate === "number");

        setSeries(parsed);
      } catch {
        if (active) {
          setErrorMsg("Could not load historical rates.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchSeries();
    return () => {
      active = false;
    };
  }, [fromCurrency, toCurrency, range]);

  const bars = useMemo(() => downsamplePoints(series, 60), [series]);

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
      startDate: series[0].date,
      endDate: series[series.length - 1].date,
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

  return (
    <View style={styles.screenContainer}>
      <ScrollView
        style={styles.scrollRoot}
        contentContainerStyle={
          isDesktop ? styles.scrollContentDesktop : styles.scrollContentMobile
        }
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={isDesktop ? styles.mainColumnDesktop : styles.mainColumnMobile}
        >
          <View style={styles.headerRow}>
            <Text style={styles.sectionTitle}>Rate trend</Text>
            {loading ? (
              <ActivityIndicator color="#F8FAFC" size="small" />
            ) : null}
          </View>

          <View style={styles.pairCard}>
            <View style={styles.selectorsRow}>
              <CurrencySelector
                value={fromCurrency}
                onChange={setFromCurrency}
                excludedCode={toCurrency}
                disabled={loading}
                showFullName={false}
              />

              <Pressable
                onPress={handleSwap}
                disabled={loading}
                style={styles.swapButton}
                accessibilityLabel="Swap currencies"
              >
                <Text style={styles.swapIconText}>⇄</Text>
              </Pressable>

              <CurrencySelector
                value={toCurrency}
                onChange={setToCurrency}
                excludedCode={fromCurrency}
                disabled={loading}
                showFullName={false}
              />
            </View>

            <View style={styles.rangeRow}>
              {RANGES.map((r) => {
                const selected = r.key === range;
                return (
                  <Pressable
                    key={r.key}
                    onPress={() => setRange(r.key)}
                    style={[
                      styles.rangePill,
                      selected && styles.rangePillActive,
                    ]}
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

          <View style={styles.dashedDivider} />

          {stats && bars.length > 0 ? (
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
                  const normalized =
                    (pt.rate - minMaxSpan.min) / minMaxSpan.span;
                  const heightPct = Math.max(
                    8,
                    Math.round(normalized * 92 + 8),
                  );
                  return (
                    <View key={pt.date} style={styles.barColumn}>
                      <View
                        style={[styles.barFill, { height: `${heightPct}%` }]}
                      />
                    </View>
                  );
                })}
              </View>

              <View style={styles.axisLabelsRow}>
                <Text style={styles.axisLabelText}>{stats.startDate}</Text>
                <Text style={styles.axisLabelText}>{stats.endDate}</Text>
              </View>

              <View style={styles.metaStatsRow}>
                <Text style={styles.metaStatText}>
                  Low: {stats.min.toFixed(4)}
                </Text>
                <Text style={styles.metaStatText}>
                  High: {stats.max.toFixed(4)}
                </Text>
              </View>
            </View>
          ) : !loading && !errorMsg ? (
            <View style={styles.statusCard}>
              <Text style={styles.statusText}>No trend data available.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <BottomNavBar />
    </View>
  );
}
