import { TextInput, View } from "react-native";
import { Text } from "react-native-paper";
import { overviewStyles as styles } from "../styles/overviewStyles";
import { CurrencySelector } from "./CurrencySelector";

const MAX_INPUT_LENGTH = 15;

interface OverviewBaseSectionProps {
  baseCurrency: string;
  onChangeBaseCurrency: (code: string) => void;
  amountText: string;
  onChangeAmountText: (text: string) => void;
  disabled: boolean;
  showFullName: boolean;
  errorMsg: string | null;
}

export function OverviewBaseSection({
  baseCurrency,
  onChangeBaseCurrency,
  amountText,
  onChangeAmountText,
  disabled,
  showFullName,
  errorMsg,
}: OverviewBaseSectionProps) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Rates overview</Text>
      </View>

      <View style={styles.baseCard}>
        <View style={styles.baseRow}>
          <CurrencySelector
            value={baseCurrency}
            onChange={onChangeBaseCurrency}
            disabled={disabled}
            showFullName={showFullName}
          />
          <TextInput
            value={amountText}
            onChangeText={(text) =>
              onChangeAmountText(text.slice(0, MAX_INPUT_LENGTH))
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
    </>
  );
}
