import { StyleSheet } from "react-native";

export const bottomNavStyles = StyleSheet.create({
  wrapperMobile: {
    width: "100%",
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    paddingTop: 8,
    paddingHorizontal: 12,
  },
  wrapperDesktop: {
    width: "100%",
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    paddingVertical: 10,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  barRowMobile: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  barRowDesktop: {
    width: "100%",
    maxWidth: 820,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  navItem: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 7,
    paddingHorizontal: 18,
    borderRadius: 12,
    minWidth: 112,
    backgroundColor: "transparent",
  },
  navItemActive: {
    backgroundColor: "#FFFFFF",
  },
  navIconInactive: {
    color: "#94A3B8",
  },
  navIconActive: {
    color: "#0B1120",
  },
  navLabel: {
    fontFamily: "SourceCodePro_600SemiBold",
    fontSize: 11,
    color: "#94A3B8",
  },
  navLabelActive: {
    fontFamily: "SourceCodePro_700Bold",
    color: "#0B1120",
  },
});