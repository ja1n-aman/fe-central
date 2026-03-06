import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { BalanceOut } from "../types";
import { formatCurrency } from "../utils/formatCurrency";

interface BalanceRowProps {
  balance: BalanceOut;
  fromName: string;
  toName: string;
  isCurrentUserDebtor: boolean;
  onSettle: () => void;
}

export default function BalanceRow({
  balance,
  fromName,
  toName,
  isCurrentUserDebtor,
  onSettle,
}: BalanceRowProps) {
  return (
    <View style={styles.container}>
      <View style={styles.info}>
        <Text style={styles.text}>
          <Text style={styles.name}>{fromName}</Text>
          {" owes "}
          <Text style={styles.name}>{toName}</Text>
        </Text>
        <Text style={styles.amount}>{formatCurrency(balance.amount)}</Text>
      </View>
      {isCurrentUserDebtor && (
        <TouchableOpacity
          style={styles.settleButton}
          activeOpacity={0.7}
          onPress={onSettle}
        >
          <Text style={styles.settleText}>Settle</Text>
        </TouchableOpacity>
      )}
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
  info: {
    flex: 1,
  },
  text: {
    fontSize: 14,
    color: "#1A1A2E",
    marginBottom: 2,
  },
  name: {
    fontWeight: "600",
  },
  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#E74C3C",
    marginTop: 2,
  },
  settleButton: {
    backgroundColor: "#2ECC71",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginLeft: 12,
  },
  settleText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
