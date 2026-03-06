import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import type { GroupOut } from "../types";

interface GroupCardProps {
  group: GroupOut;
  memberCount?: number;
  onPress: () => void;
}

export default function GroupCard({
  group,
  memberCount,
  onPress,
}: GroupCardProps) {
  const formattedDate = new Date(group.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>👥</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {group.name}
        </Text>
        <View style={styles.meta}>
          {memberCount !== undefined && (
            <Text style={styles.metaText}>
              {memberCount} member{memberCount !== 1 ? "s" : ""}
            </Text>
          )}
          <Text style={styles.metaText}>Created {formattedDate}</Text>
        </View>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E8E8EE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EDEDFA",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 4,
  },
  meta: {
    flexDirection: "row",
    gap: 12,
  },
  metaText: {
    fontSize: 12,
    color: "#7C7C8D",
  },
  chevron: {
    fontSize: 24,
    color: "#7C7C8D",
    marginLeft: 8,
  },
});
