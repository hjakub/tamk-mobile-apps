import { useEffect, useMemo, useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNavBar } from "../components/BottomNavBar";
import {
  TrendControlsSection,
  type TrendRangeKey,
} from "../components/TrendControlsSection";
import {
  TrendGraphSection,
  type TrendTimePoint,
} from "../components/TrendGraphSection";
import { trendStyles as styles } from "../styles/trendStyles";

function formatIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getStartDateForRange(range: TrendRangeKey): string {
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

function downsamplePoints(
  points: TrendTimePoint[],
  maxBars = 60,
): TrendTimePoint[] {
  if (points.length <= maxBars) return points;
  const step = (points.length - 1) / (maxBars - 1);
  const sampled: TrendTimePoint[] = [];
  for (let i = 0; i < maxBars; i++) {
    const idx = Math.min(points.length - 1, Math.round(i * step));
    sampled.push(points[idx]);
  }
  return sampled;
}

export function TrendScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= 768;

  const [fromCurrency, setFromCurrency] = useState("EUR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [range, setRange] = useState<TrendRangeKey>("6M");
  const [series, setSeries] = useState<TrendTimePoint[]>([]);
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

        const parsed: TrendTimePoint[] = Object.keys(rawRates)
          .sort()
          .map((date) => ({
            date,
            rate: rawRates[date]?.[toCurrency],
          }))
          .filter((pt): pt is TrendTimePoint => typeof pt.rate === "number");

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

  return (
    <View style={[styles.screenContainer, { paddingTop: insets.top }]}>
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
          <TrendControlsSection
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            onChangeFromCurrency={setFromCurrency}
            onChangeToCurrency={setToCurrency}
            onSwap={handleSwap}
            range={range}
            onChangeRange={setRange}
            loading={loading}
            errorMsg={errorMsg}
          />

          <View style={styles.dashedDivider} />

          <TrendGraphSection
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            series={series}
            bars={bars}
            loading={loading}
            errorMsg={errorMsg}
          />
        </View>
      </ScrollView>
      <BottomNavBar />
    </View>
  );
}
