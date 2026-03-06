import React from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import type { SplitType, GroupMemberOut } from "../types";
import PendingBadge from "./PendingBadge";
import { formatCurrency } from "../utils/formatCurrency";

interface MemberSplitRowProps {
  member: GroupMemberOut;
  memberName: string;
  splitType: SplitType;
  value: number;
  computedAmount?: number;
  onValueChange: (val: number) => void;
  perShareAmount?: number;
}

export default function MemberSplitRow({
  member,
  memberName,
  splitType,
  value,
  computedAmount,
  onValueChange,
  perShareAmount,
}: MemberSplitRowProps) {
  const isPending = member.status === "pending";
  const isReadOnly = splitType === "equal";

  const handleChange = (text: string) => {
    const parsed = parseFloat(text);
    onValueChange(isNaN(parsed) ? 0 : parsed);
  };

  const getSuffix = (): string => {
    switch (splitType) {
      case "percentage":
        return "%";
      case "shares":
        return perShareAmount !== undefined
          ? ` (${formatCurrency(perShareAmount)})`
          : "";
      default:
        return "";
    }
  };

  const getPrefix = (): string => {
    if (splitType === "exact" || splitType === "equal") return "₹";
    return "";
  };

  return (
    <View style={[styles.container, isPending && styles.pendingContainer]}>
      <View style={styles.nameSection}>
        <Text
          style={[styles.name, isPending && styles.pendingName]}
          numberOfLines={1}
        >
          {memberName}
        </Text>
        {isPending && <PendingBadge />}
      </View>
      <View style={styles.inputSection}>
        {getPrefix() ? <Text style={styles.prefix}>{getPrefix()}</Text> : null}
        {isReadOnly ? (
          <Text style={styles.readOnlyValue}>
            {computedAmount !== undefined ? computedAmount.toFixed(2) : "0.00"}
          </Text>
        ) : (
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={value === 0 ? "" : String(value)}
            onChangeText={handleChange}
            placeholder="0"
            placeholderTextColor="#B0B0C0"
          />
        )}
        {getSuffix() ? <Text style={styles.suffix}>{getSuffix()}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8EE",
  },
  pendingContainer: {
    opacity: 0.65,
  },
  nameSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1A1A2E",
  },
  pendingName: {
    color: "#7C7C8D",
  },
  inputSection: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 100,
    justifyContent: "flex-end",
  },
  prefix: {
    fontSize: 15,
    color: "#7C7C8D",
    marginRight: 2,
  },
  suffix: {
    fontSize: 13,
    color: "#7C7C8D",
    marginLeft: 4,
  },
  input: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    textAlign: "right",
    minWidth: 60,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#F8F9FD",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E8E8EE",
  },
  readOnlyValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    textAlign: "right",
    minWidth: 60,
  },
});
