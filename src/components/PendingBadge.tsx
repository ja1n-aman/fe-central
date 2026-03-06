import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface PendingBadgeProps {
  label?: string;
}

export default function PendingBadge({ label = "pending" }: PendingBadgeProps) {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: "#FFF3CD",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
    color: "#856404",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
