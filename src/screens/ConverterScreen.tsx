import { ScrollView, useWindowDimensions, View } from "react-native";
import { ConverterSection } from "../components/ConverterSection";
import { HistorySection } from "../components/HistorySection";
import { converterStyles as styles } from "../styles/converterStyles";

export function ConverterScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

  return (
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
        <ConverterSection isDesktop={isDesktop} />
        <View style={styles.dashedDivider} />
        <HistorySection isDesktop={isDesktop} />
      </View>
    </ScrollView>
  );
}
