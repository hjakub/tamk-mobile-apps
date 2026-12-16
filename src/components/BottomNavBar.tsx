import { MaterialCommunityIcons } from "@expo/vector-icons";
import { type Href, usePathname, useRouter } from "expo-router";
import { Pressable, useWindowDimensions, View } from "react-native";
import { Text } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bottomNavStyles as styles } from "../styles/bottomNavStyles";

interface NavDestination {
  label: string;
  route: string;
  icon: "swap-horizontal" | "view-list" | "chart-line";
}

const DESTINATIONS: NavDestination[] = [
  { label: "Converter", route: "/", icon: "swap-horizontal" },
  { label: "Overview", route: "/overview", icon: "view-list" },
  { label: "Trend", route: "/trends", icon: "chart-line" },
];

export function BottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= 768;

  const mobileBottomPadding = Math.max(insets.bottom, 10);

  return (
    <View
      style={[
        isDesktop ? styles.wrapperDesktop : styles.wrapperMobile,
        !isDesktop && { paddingBottom: mobileBottomPadding },
      ]}
    >
      <View style={isDesktop ? styles.barRowDesktop : styles.barRowMobile}>
        {DESTINATIONS.map((item) => {
          const isActive =
            item.route === "/"
              ? pathname === "/" || pathname === ""
              : pathname.startsWith(item.route);

          return (
            <Pressable
              key={item.route}
              onPress={() => {
                if (!isActive) {
                  router.replace(item.route as Href);
                }
              }}
              style={[styles.navItem, isActive && styles.navItemActive]}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={18}
                color={
                  isActive
                    ? styles.navIconActive.color
                    : styles.navIconInactive.color
                }
              />
              <Text
                style={[styles.navLabel, isActive && styles.navLabelActive]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
