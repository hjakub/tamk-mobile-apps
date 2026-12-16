import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "react-native-paper";
import { BottomNavBar } from "../components/BottomNavBar";
import { CurrencySelector } from "../components/CurrencySelector";
import { CURRENCIES, getCurrencyFlagUri } from "../data/currencies";
import { formatMoney } from "../data/formatDate";
import { overviewStyles as styles } from "../styles/overviewStyles";

interface RateRow {
  code: string;
  name: string;
  convertedAmount: string;
}

const MAX_INPUT_LENGTH = 15;

export function MultiCurrencyOverviewScreen() {
  const { width } = useWindowDimensions();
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

  const rows: RateRow[] = useMemo(() => {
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
            <Text style={styles.sectionTitle}>Rates overview</Text>
          </View>

          <View style={styles.baseCard}>
            <View style={styles.baseRow}>
              <CurrencySelector
                value={baseCurrency}
                onChange={setBaseCurrency}
                disabled={loading}
                showFullName={isDesktop}
              />
              <TextInput
                value={amountText}
                onChangeText={(text) =>
                  setAmountText(text.slice(0, MAX_INPUT_LENGTH))
                }
                maxLength={MAX_INPUT_LENGTH}
                keyboardType="decimal-pad"
                placeholder="1.00"
                placeholderTextColor="#475569"
                style={styles.amountInput}
              />
            </View>
            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          </View>

          <View style={styles.headerRow}>
            {loading ? (
              <ActivityIndicator color="#F8FAFC" size="small" />
            ) : null}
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
        </View>
      </ScrollView>
      <BottomNavBar />
    </View>
  );
}
