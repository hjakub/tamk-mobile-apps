import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { Text } from "react-native-paper";
import { formatDateDDMMYYYYHHMM, formatMoney } from "../data/formatDate";
import { useHistoryStore } from "../store/historyStore";
import { converterStyles as styles } from "../styles/converterStyles";
import { CurrencySelector } from "./CurrencySelector";

interface ConverterSectionProps {
  isDesktop: boolean;
}

const MAX_INPUT_LENGTH = 16;

export function ConverterSection({ isDesktop }: ConverterSectionProps) {
  const addEntry = useHistoryStore((state) => state.addEntry);

  const [amountText, setAmountText] = useState("");
  const [convertedText, setConvertedText] = useState("");
  const [fromCurrency, setFromCurrency] = useState("EUR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setConvertedText("");
    setErrorMsg(null);
  };

  const handleConvert = async () => {
    setErrorMsg(null);

    if (fromCurrency === toCurrency) {
      setErrorMsg("Choose two different currencies to convert.");
      return;
    }

    const cleaned = amountText.replace(/\s+/g, "").replace(",", ".");
    const numericAmount = Number(cleaned);

    if (!cleaned || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg("Enter a valid positive amount.");
      return;
    }

    const formattedAmount = formatMoney(numericAmount);
    const timestamp = formatDateDDMMYYYYHHMM();

    setLoading(true);
    try {
      const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(
        fromCurrency,
      )}&symbols=${encodeURIComponent(toCurrency)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API error (${response.status})`);
      }

      const data = await response.json();
      const rate = data?.rates?.[toCurrency];

      if (typeof rate !== "number") {
        throw new Error("Exchange rate unavailable.");
      }

      const convertedFormatted = formatMoney(numericAmount * rate);
      setConvertedText(convertedFormatted);

      addEntry({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        amount: formattedAmount,
        fromCurrency,
        toCurrency,
        converted: convertedFormatted,
        rate,
        timestamp,
      });
    } catch {
      setErrorMsg(
        "Could not fetch exchange rate. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Conversion</Text>
      </View>

      <View style={styles.converterCard}>
        {/* from row */}
        <View style={styles.inputBox}>
          <CurrencySelector
            value={fromCurrency}
            onChange={(code) => {
              setFromCurrency(code);
              setConvertedText("");
              setErrorMsg(null);
            }}
            excludedCode={toCurrency}
            disabled={loading}
            showFullName={isDesktop}
          />
          <View style={styles.fieldValueGroup}>
            <TextInput
              value={amountText}
              onChangeText={(text) =>
                setAmountText(text.slice(0, MAX_INPUT_LENGTH))
              }
              maxLength={MAX_INPUT_LENGTH}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#475569"
              style={styles.amountTextInput}
            />
          </View>
        </View>

        {/* swap row */}
        <View style={styles.middleRow}>
          <Text style={styles.convertedToText}>Convert to</Text>
          <Pressable
            onPress={handleSwapCurrencies}
            disabled={loading}
            style={styles.swapButton}
            accessibilityLabel="Swap currencies"
          >
            <Text style={styles.swapIconText}>⇅</Text>
          </Pressable>
        </View>

        {/* to row */}
        <View style={styles.inputBox}>
          <CurrencySelector
            value={toCurrency}
            onChange={(code) => {
              setToCurrency(code);
              setConvertedText("");
              setErrorMsg(null);
            }}
            excludedCode={fromCurrency}
            disabled={loading}
            showFullName={isDesktop}
          />
          <View style={styles.fieldValueGroup}>
            <Text style={styles.outputValueText} numberOfLines={1}>
              {convertedText || "0.00"}
            </Text>
          </View>
        </View>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <View
          style={isDesktop ? styles.actionRowDesktop : styles.actionRowMobile}
        >
          <Pressable
            onPress={handleConvert}
            disabled={loading}
            style={[
              isDesktop
                ? styles.convertButtonDesktop
                : styles.convertButtonMobile,
              loading && styles.convertButtonDisabled,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#0B1120" size="small" />
            ) : (
              <Text style={styles.convertButtonText}>Convert</Text>
            )}
          </Pressable>
        </View>
      </View>
    </>
  );
}
