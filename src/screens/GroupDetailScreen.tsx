import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  ScrollView,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList, GroupMemberOut } from "../types";
import { useGroupStore } from "../store/groupStore";
import { useAuthStore } from "../store/authStore";
import ExpenseItem from "../components/ExpenseItem";
import BalanceRow from "../components/BalanceRow";
import PendingBadge from "../components/PendingBadge";
import { sendInvite } from "../api/api";

type Nav = NativeStackNavigationProp<HomeStackParamList, "GroupDetail">;
type Route = RouteProp<HomeStackParamList, "GroupDetail">;

type TabType = "expenses" | "balances";

export default function GroupDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId } = route.params;
  const user = useAuthStore((s) => s.user);

  const {
    currentGroup,
    expenses,
    balances,
    isLoading,
    error,
    fetchGroupDetail,
    fetchExpenses,
    fetchBalances,
    clearCurrent,
  } = useGroupStore();

  const [activeTab, setActiveTab] = useState<TabType>("expenses");
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    await Promise.all([
      fetchGroupDetail(groupId),
      fetchExpenses(groupId),
      fetchBalances(groupId),
    ]);
  }, [groupId]);

  useEffect(() => {
    loadAll();
    return () => clearCurrent();
  }, [groupId]);

  // Reload when coming back from AddExpense / Settle
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadAll();
    });
    return unsubscribe;
  }, [navigation, loadAll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  }, [loadAll]);

  const getMemberName = (userId: string): string => {
    if (!currentGroup) return userId;
    const member = currentGroup.members.find(
      (m) => m.user_id === userId
    );
    if (member) {
      return member.email || userId;
    }
    if (userId === user?.id) return user.name || "You";
    return userId.slice(0, 8) + "…";
  };

  const handleInvite = () => {
    Alert.prompt(
      "Invite Member",
      "Enter email address to invite:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send Invite",
          onPress: async (email?: string) => {
            if (!email?.trim()) return;
            try {
              await sendInvite(groupId, email.trim());
              Alert.alert("Success", "Invite sent successfully!");
              fetchGroupDetail(groupId);
            } catch (e: any) {
              Alert.alert(
                "Error",
                e?.response?.data?.detail || "Failed to send invite."
              );
            }
          },
        },
      ],
      "plain-text",
      "",
      "email-address"
    );
  };

  if (isLoading && !currentGroup) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5B67CA" />
      </View>
    );
  }

  if (error && !currentGroup) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAll}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const members = currentGroup?.members || [];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>‹ Back</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleInvite}>
            <Text style={styles.inviteButton}>+ Invite</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.groupName}>{currentGroup?.name || "Group"}</Text>

        {/* Member chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.memberScroll}
          contentContainerStyle={styles.memberScrollContent}
        >
          {members.map((m) => (
            <View
              key={m.id}
              style={[
                styles.memberChip,
                m.status === "pending" && styles.pendingChip,
              ]}
            >
              <Text
                style={[
                  styles.memberChipText,
                  m.status === "pending" && styles.pendingChipText,
                ]}
                numberOfLines={1}
              >
                {m.user_id === user?.id
                  ? "You"
                  : m.email || m.user_id?.slice(0, 8) || "?"}
              </Text>
              {m.status === "pending" && (
                <View style={styles.chipBadge}>
                  <Text style={styles.chipBadgeText}>P</Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Tab switcher */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "expenses" && styles.activeTab]}
          onPress={() => setActiveTab("expenses")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "expenses" && styles.activeTabText,
            ]}
          >
            Expenses
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "balances" && styles.activeTab]}
          onPress={() => setActiveTab("balances")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "balances" && styles.activeTabText,
            ]}
          >
            Balances
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === "expenses" ? (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#5B67CA"
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🧾</Text>
              <Text style={styles.emptyText}>No expenses yet</Text>
            </View>
          }
          renderItem={({ item }) => (
            <ExpenseItem
              expense={item}
              paidByName={getMemberName(item.paid_by)}
            />
          )}
        />
      ) : (
        <FlatList
          data={balances}
          keyExtractor={(item) => `${item.from_user}-${item.to_user}`}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#5B67CA"
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyText}>All settled up!</Text>
            </View>
          }
          renderItem={({ item }) => (
            <BalanceRow
              balance={item}
              fromName={getMemberName(item.from_user)}
              toName={getMemberName(item.to_user)}
              isCurrentUserDebtor={item.from_user === user?.id}
              onSettle={() =>
                navigation.navigate("Settle", {
                  groupId,
                  fromUser: item.from_user,
                  toUser: item.to_user,
                  currentAmount: item.amount,
                })
              }
            />
          )}
        />
      )}

      {/* FAB: Add Expense */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => navigation.navigate("AddExpense", { groupId })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FD",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F9FD",
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: "#E74C3C",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#5B67CA",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  retryButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 15,
  },
  header: {
    backgroundColor: "#5B67CA",
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  backButton: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
  inviteButton: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    overflow: "hidden",
  },
  groupName: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  memberScroll: {
    marginTop: 4,
  },
  memberScrollContent: {
    gap: 8,
  },
  memberChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pendingChip: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderStyle: "dashed",
  },
  memberChipText: {
    fontSize: 13,
    color: "#FFFFFF",
    fontWeight: "500",
    maxWidth: 100,
  },
  pendingChipText: {
    color: "rgba(255,255,255,0.6)",
  },
  chipBadge: {
    marginLeft: 4,
    backgroundColor: "rgba(255,243,205,0.8)",
    borderRadius: 4,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  chipBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#856404",
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8EE",
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#5B67CA",
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#7C7C8D",
  },
  activeTabText: {
    color: "#5B67CA",
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 100,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: "#7C7C8D",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#5B67CA",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#5B67CA",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: "#FFFFFF",
    fontWeight: "400",
    lineHeight: 30,
  },
});
