import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface StatCardProps {
  title: string;
  amount: string;
  variant: "owe" | "owed" | "neutral";
}

export default function StatCard({ title, amount, variant }: StatCardProps) {
  const amountColor =
    variant === "owe"
      ? "#E74C3C"
      : variant === "owed"
      ? "#2ECC71"
      : "#1A1A2E";

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.amount, { color: amountColor }]}>{amount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8E8EE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 11,
    color: "#7C7C8D",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
  },
});
