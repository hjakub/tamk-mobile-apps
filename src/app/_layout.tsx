import {
  SourceCodePro_400Regular,
  SourceCodePro_600SemiBold,
  SourceCodePro_700Bold,
  useFonts,
} from "@expo-google-fonts/source-code-pro";
import { DarkTheme, Tabs, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { MD3DarkTheme, PaperProvider } from "react-native-paper";
import { layoutStyles as styles } from "../styles/layoutStyles";

export default function RootLayout() {
  const [mounted, setMounted] = useState(false);
  const [fontsLoaded] = useFonts({
    SourceCodePro_400Regular,
    SourceCodePro_600SemiBold,
    SourceCodePro_700Bold,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !fontsLoaded) {
    return null;
  }

  return (
    <PaperProvider theme={MD3DarkTheme}>
      <ThemeProvider value={DarkTheme}>
        <StatusBar style="light" />
        <Tabs
          tabBar={() => null}
          screenOptions={{
            title: "Rate Converter",
            headerStyle: styles.header,
            headerTintColor: "#F8FAFC",
            sceneStyle: styles.content,
          }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="overview" />
          <Tabs.Screen name="trends" />
        </Tabs>
      </ThemeProvider>
    </PaperProvider>
  );
}
