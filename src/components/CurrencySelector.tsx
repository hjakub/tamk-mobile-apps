import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Button, Modal, Portal, Text } from "react-native-paper";
import {
  CURRENCIES,
  CurrencyOption,
  getCurrencyFlagUri,
  POPULAR_CODES,
} from "../data/currencies";
import { currencySelectorStyles as styles } from "../styles/currencySelectorStyles";

interface CurrencySelectorProps {
  value: string;
  onChange: (code: string) => void;
  excludedCode?: string;
  disabled?: boolean;
  showFullName?: boolean;
}

export function CurrencySelector({
  value,
  onChange,
  excludedCode,
  disabled,
  showFullName = false,
}: CurrencySelectorProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");

  const selectedCurrency = useMemo(
    () => CURRENCIES.find((c) => c.code === value),
    [value],
  );

  const { popularList, allAlphabeticalList } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (c: CurrencyOption) =>
      !q ||
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q);

    const popular = POPULAR_CODES.map((code) =>
      CURRENCIES.find((c) => c.code === code),
    ).filter((c): c is CurrencyOption => c !== undefined && matches(c));

    const allSorted = [...CURRENCIES]
      .filter(matches)
      .sort((a, b) => a.code.localeCompare(b.code));

    return {
      popularList: popular,
      allAlphabeticalList: allSorted,
    };
  }, [query]);

  const handleSelect = (code: string) => {
    if (code === excludedCode) {
      return;
    }
    onChange(code);
    setVisible(false);
    setQuery("");
  };

  const renderOption = (item: CurrencyOption, keyPrefix: string) => {
    const isSelected = item.code === value;
    const isExcluded = Boolean(excludedCode && item.code === excludedCode);

    return (
      <Pressable
        key={`${keyPrefix}-${item.code}`}
        disabled={isExcluded}
        onPress={() => handleSelect(item.code)}
        style={[
          styles.optionRow,
          isSelected && styles.optionRowSelected,
          isExcluded && styles.optionRowDisabled,
        ]}
      >
        <Image
          source={{ uri: getCurrencyFlagUri(item.code) }}
          style={[styles.flagImage, isExcluded && styles.flagImageDisabled]}
        />
        <Text
          style={[styles.optionCode, isExcluded && styles.optionTextDisabled]}
        >
          {item.code}
        </Text>
        <Text
          style={[styles.optionName, isExcluded && styles.optionTextDisabled]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {!isExcluded && isSelected ? <View style={styles.selectedDot} /> : null}
      </Pressable>
    );
  };

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [
          styles.triggerButton,
          isDesktop && showFullName && { maxWidth: 340 },
          pressed && styles.triggerButtonPressed,
          disabled && styles.triggerButtonDisabled,
        ]}
      >
        <Image
          source={{ uri: getCurrencyFlagUri(value) }}
          style={styles.flagImage}
        />
        <View style={styles.triggerTextGroup}>
          <Text style={styles.triggerCode}>{value}</Text>
          {showFullName && selectedCurrency ? (
            <Text style={styles.triggerName} numberOfLines={1}>
              {selectedCurrency.name}
            </Text>
          ) : null}
        </View>
        <Text style={styles.chevron}>▼</Text>
      </Pressable>

      <Portal>
        <Modal
          visible={visible}
          onDismiss={() => {
            setVisible(false);
            setQuery("");
          }}
          contentContainerStyle={styles.modalOverlay}
        >
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search currency.."
            placeholderTextColor="#64748B"
            style={styles.searchInput}
            autoCorrect={false}
          />

          <ScrollView style={styles.listScroll}>
            {popularList.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>Popular</Text>
                {popularList.map((item) => renderOption(item, "popular"))}
              </>
            ) : null}

            {allAlphabeticalList.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>All</Text>
                {allAlphabeticalList.map((item) => renderOption(item, "all"))}
              </>
            ) : null}

            {popularList.length === 0 && allAlphabeticalList.length === 0 ? (
              <Text style={styles.emptySearchText}>
                No matching currencies found.
              </Text>
            ) : null}
          </ScrollView>

          <Button
            mode="outlined"
            onPress={() => {
              setVisible(false);
              setQuery("");
            }}
            style={styles.closeButton}
            labelStyle={styles.closeButtonLabel}
          >
            Close
          </Button>
        </Modal>
      </Portal>
    </>
  );
}
