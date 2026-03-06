import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { SplitType } from "../types";

interface SplitTypeSelectorProps {
  selected: SplitType;
  onSelect: (type: SplitType) => void;
}

const SPLIT_OPTIONS: { key: SplitType; label: string }[] = [
  { key: "equal", label: "Equal" },
  { key: "exact", label: "Exact" },
  { key: "percentage", label: "%" },
  { key: "shares", label: "Shares" },
];

export default function SplitTypeSelector({
  selected,
  onSelect,
}: SplitTypeSelectorProps) {
  return (
    <View style={styles.container}>
      {SPLIT_OPTIONS.map((opt) => {
        const isActive = selected === opt.key;
        return (
          <TouchableOpacity
            key={opt.key}
            style={[styles.tab, isActive && styles.activeTab]}
            activeOpacity={0.7}
            onPress={() => onSelect(opt.key)}
          >
            <Text style={[styles.tabText, isActive && styles.activeText]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#F0F0FA",
    borderRadius: 10,
    padding: 4,
    marginHorizontal: 16,
    marginVertical: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#5B67CA",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#7C7C8D",
  },
  activeText: {
    color: "#FFFFFF",
  },
});
