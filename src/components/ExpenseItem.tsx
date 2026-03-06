import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { ExpenseOut } from "../types";
import { formatCurrency } from "../utils/formatCurrency";

interface ExpenseItemProps {
  expense: ExpenseOut;
  paidByName: string;
}

export default function ExpenseItem({ expense, paidByName }: ExpenseItemProps) {
  const formattedDate = new Date(expense.created_at).toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "short" }
  );

  const splitLabel =
    expense.split_type.charAt(0).toUpperCase() + expense.split_type.slice(1);

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🧾</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.description} numberOfLines={1}>
            {expense.description}
          </Text>
          <Text style={styles.meta}>
            Paid by {paidByName} · {formattedDate}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{splitLabel}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E8E8EE",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F0F0FA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  icon: {
    fontSize: 16,
  },
  details: {
    flex: 1,
  },
  description: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  meta: {
    fontSize: 12,
    color: "#7C7C8D",
  },
  right: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 4,
  },
  tag: {
    backgroundColor: "#EDEDFA",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#5B67CA",
    textTransform: "uppercase",
  },
});
