import { useEffect, useMemo, useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNavBar } from "../components/BottomNavBar";
import { OverviewBaseSection } from "../components/OverviewBaseSection";
import {
  OverviewListSection,
  type OverviewRateRow,
} from "../components/OverviewListSection";
import { CURRENCIES } from "../data/currencies";
import { formatMoney } from "../data/formatDate";
import { overviewStyles as styles } from "../styles/overviewStyles";

export function MultiCurrencyOverviewScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= 768;

  const [baseCurrency, setBaseCurrency] = useState("EUR");
  const [amountText, setAmountText] = useState("1");
  const [ratesMap, setRatesMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadRates() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(
          baseCurrency,
        )}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`API error (${response.status})`);
        }
        const data = await response.json();
        if (active && data?.rates && typeof data.rates === "object") {
          setRatesMap(data.rates);
        }
      } catch {
        if (active) {
          setErrorMsg("Could not load exchange rates.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRates();
    return () => {
      active = false;
    };
  }, [baseCurrency]);

  const parsedAmount = useMemo(() => {
    const cleaned = amountText.replace(/\s+/g, "").replace(",", ".");
    const num = Number(cleaned);
    return !cleaned || Number.isNaN(num) || num < 0 ? 1 : num;
  }, [amountText]);

  const rows: OverviewRateRow[] = useMemo(() => {
    return CURRENCIES.filter((c) => c.code !== baseCurrency)
      .sort((a, b) => a.code.localeCompare(b.code))
      .map((c) => {
        const rate = ratesMap[c.code];
        return {
          code: c.code,
          name: c.name,
          convertedAmount:
            typeof rate === "number" ? formatMoney(parsedAmount * rate) : "—",
        };
      });
  }, [baseCurrency, ratesMap, parsedAmount]);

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
          <OverviewBaseSection
            baseCurrency={baseCurrency}
            onChangeBaseCurrency={setBaseCurrency}
            amountText={amountText}
            onChangeAmountText={setAmountText}
            disabled={loading}
            showFullName={isDesktop}
            errorMsg={errorMsg}
          />

          <OverviewListSection rows={rows} loading={loading} />
        </View>
      </ScrollView>
      <BottomNavBar />
    </View>
  );
}
