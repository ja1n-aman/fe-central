import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList, BalanceOut } from "../types";
import { useGroupStore } from "../store/groupStore";
import { useAuthStore } from "../store/authStore";
import GroupCard from "../components/GroupCard";
import StatCard from "../components/StatCard";
import { formatCurrency } from "../utils/formatCurrency";
import { getGroupBalances } from "../api/api";

type Nav = NativeStackNavigationProp<HomeStackParamList, "Dashboard">;

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { groups, isLoading, error, fetchGroups, createGroup } =
    useGroupStore();
  const user = useAuthStore((s) => s.user);

  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [creating, setCreating] = useState(false);

  // Aggregate balance stats across all groups
  const [youOwe, setYouOwe] = useState(0);
  const [youAreOwed, setYouAreOwed] = useState(0);

  const loadBalanceStats = useCallback(async () => {
    if (!user || groups.length === 0) {
      setYouOwe(0);
      setYouAreOwed(0);
      return;
    }
    let owe = 0;
    let owed = 0;
    try {
      const results = await Promise.allSettled(
        groups.map((g) => getGroupBalances(g.id))
      );
      for (const result of results) {
        if (result.status === "fulfilled") {
          for (const b of result.value.items) {
            if (b.from_user === user.id) owe += b.amount;
            if (b.to_user === user.id) owed += b.amount;
          }
        }
      }
    } catch {
      // silently fail for stats
    }
    setYouOwe(owe);
    setYouAreOwed(owed);
  }, [user, groups]);

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    loadBalanceStats();
  }, [groups, loadBalanceStats]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  }, [fetchGroups]);

  const handleCreateGroup = async () => {
    const name = newGroupName.trim();
    if (!name) {
      Alert.alert("Error", "Group name cannot be empty.");
      return;
    }
    setCreating(true);
    try {
      await createGroup(name);
      setShowCreateModal(false);
      setNewGroupName("");
    } catch {
      Alert.alert("Error", "Failed to create group. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const netBalance = youAreOwed - youOwe;

  if (isLoading && groups.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5B67CA" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>SplitSmart</Text>
        <Text style={styles.headerSubtitle}>
          Welcome, {user?.name?.split(" ")[0] || "there"}
        </Text>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard
          title="You Owe"
          amount={formatCurrency(youOwe)}
          variant="owe"
        />
        <StatCard
          title="You're Owed"
          amount={formatCurrency(youAreOwed)}
          variant="owed"
        />
        <StatCard
          title="Net Balance"
          amount={formatCurrency(Math.abs(netBalance))}
          variant={netBalance >= 0 ? "owed" : "owe"}
        />
      </View>

      {/* Error */}
      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={fetchGroups}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Groups list */}
      <FlatList
        data={groups}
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
            <Text style={styles.emptyIcon}>📂</Text>
            <Text style={styles.emptyTitle}>No Groups Yet</Text>
            <Text style={styles.emptySubtitle}>
              Create your first group to start splitting expenses!
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <GroupCard
            group={item}
            onPress={() =>
              navigation.navigate("GroupDetail", { groupId: item.id })
            }
          />
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => setShowCreateModal(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Create Group Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Group</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Trip to Goa"
              placeholderTextColor="#B0B0C0"
              value={newGroupName}
              onChangeText={setNewGroupName}
              autoFocus
              maxLength={100}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => {
                  setShowCreateModal(false);
                  setNewGroupName("");
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalConfirm,
                  creating && styles.disabledButton,
                ]}
                onPress={handleCreateGroup}
                disabled={creating}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.modalConfirmText}>Create</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: "#5B67CA",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FDE8E8",
    marginHorizontal: 16,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  errorText: {
    flex: 1,
    color: "#E74C3C",
    fontSize: 14,
  },
  retryText: {
    color: "#5B67CA",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 12,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 100,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: "#7C7C8D",
    textAlign: "center",
    lineHeight: 22,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A2E",
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: "#F8F9FD",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: "#1A1A2E",
    borderWidth: 1,
    borderColor: "#E8E8EE",
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalCancel: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#7C7C8D",
  },
  modalConfirm: {
    backgroundColor: "#5B67CA",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  modalConfirmText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  disabledButton: {
    opacity: 0.6,
  },
});
