import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type {
  HomeStackParamList,
  SplitType,
  GroupMemberOut,
  ExpenseSplitIn,
} from "../types";
import { useGroupStore } from "../store/groupStore";
import { useAuthStore } from "../store/authStore";
import SplitTypeSelector from "../components/SplitTypeSelector";
import MemberSplitRow from "../components/MemberSplitRow";
import {
  validateSplits,
  computeEqualSplit,
  computeShareAmount,
  computePercentageAmount,
} from "../utils/splitCalculator";
import { formatCurrency } from "../utils/formatCurrency";

type Nav = NativeStackNavigationProp<HomeStackParamList, "AddExpense">;
type Route = RouteProp<HomeStackParamList, "AddExpense">;

export default function AddExpenseScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId } = route.params;
  const user = useAuthStore((s) => s.user);
  const { currentGroup, createExpense, fetchGroupDetail } = useGroupStore();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [paidBy, setPaidBy] = useState<string>("");
  const [splitType, setSplitType] = useState<SplitType>("equal");
  const [splitValues, setSplitValues] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  // Ensure group detail is loaded
  useEffect(() => {
    if (!currentGroup || currentGroup.id !== groupId) {
      fetchGroupDetail(groupId);
    }
  }, [groupId]);

  // Set default payer to current user
  useEffect(() => {
    if (user && !paidBy) {
      setPaidBy(user.id);
    }
  }, [user]);

  const members: GroupMemberOut[] = currentGroup?.members || [];

  // Active members (can be payer)
  const activeMembers = useMemo(
    () => members.filter((m) => m.status === "active" && m.user_id),
    [members]
  );

  // Initialize split values when members or split type change
  useEffect(() => {
    const initial: Record<string, number> = {};
    members.forEach((m) => {
      const key = m.user_id || m.email || m.id;
      if (splitType === "equal") {
        initial[key] = 1;
      } else if (splitType === "shares") {
        initial[key] = 1;
      } else {
        initial[key] = 0;
      }
    });
    setSplitValues(initial);
  }, [members.length, splitType]);

  const parsedAmount = parseFloat(amount) || 0;

  const getMemberKey = (m: GroupMemberOut): string =>
    m.user_id || m.email || m.id;

  const getMemberName = (m: GroupMemberOut): string => {
    if (m.user_id === user?.id) return `${user.name} (You)`;
    return m.email || m.user_id?.slice(0, 8) || "Unknown";
  };

  const getComputedAmount = (m: GroupMemberOut): number => {
    const key = getMemberKey(m);
    const val = splitValues[key] || 0;
    if (splitType === "equal") {
      return computeEqualSplit(parsedAmount, members.length);
    }
    if (splitType === "exact") return val;
    if (splitType === "percentage") return computePercentageAmount(parsedAmount, val);
    if (splitType === "shares") {
      const totalShares = Object.values(splitValues).reduce((a, b) => a + b, 0);
      return computeShareAmount(parsedAmount, val, totalShares);
    }
    return 0;
  };

  const totalShares = useMemo(
    () => Object.values(splitValues).reduce((a, b) => a + b, 0),
    [splitValues]
  );

  const perShareAmount = useMemo(() => {
    if (splitType !== "shares" || totalShares === 0) return 0;
    return Math.floor((parsedAmount / totalShares) * 100) / 100;
  }, [parsedAmount, totalShares, splitType]);

  const splitSummary = useMemo(() => {
    if (splitType === "exact") {
      const sum = Object.values(splitValues).reduce((a, b) => a + b, 0);
      return `Sum: ${formatCurrency(sum)} / ${formatCurrency(parsedAmount)}`;
    }
    if (splitType === "percentage") {
      const sum = Object.values(splitValues).reduce((a, b) => a + b, 0);
      return `Total: ${sum.toFixed(1)}% / 100%`;
    }
    if (splitType === "shares") {
      return `${totalShares} shares · ${formatCurrency(perShareAmount)} per share`;
    }
    return `${formatCurrency(computeEqualSplit(parsedAmount, members.length))} each`;
  }, [splitType, splitValues, parsedAmount, members.length, totalShares, perShareAmount]);

  const handleUpdateSplit = (key: string, val: number) => {
    setSplitValues((prev) => ({ ...prev, [key]: val }));
  };

  const buildSplits = (): ExpenseSplitIn[] => {
    return members.map((m) => {
      const key = getMemberKey(m);
      const val = splitValues[key] || 0;
      const split: ExpenseSplitIn = { value: val };
      if (m.user_id) split.user_id = m.user_id;
      else if (m.email) split.email = m.email;
      return split;
    });
  };

  const canSubmit = useMemo(() => {
    if (!description.trim()) return false;
    if (parsedAmount <= 0) return false;
    if (!paidBy) return false;
    const splits = members.map((m) => ({
      value: splitValues[getMemberKey(m)] || 0,
    }));
    const validation = validateSplits(parsedAmount, splits, splitType);
    return validation.valid;
  }, [description, parsedAmount, paidBy, splitValues, splitType, members]);

  const handleSubmit = async () => {
    const splits = members.map((m) => ({
      value: splitValues[getMemberKey(m)] || 0,
    }));
    const validation = validateSplits(parsedAmount, splits, splitType);
    if (!validation.valid) {
      Alert.alert("Validation Error", validation.error || "Invalid splits.");
      return;
    }

    setSubmitting(true);
    try {
      await createExpense({
        group_id: groupId,
        description: description.trim(),
        amount: parsedAmount,
        paid_by: paidBy,
        split_type: splitType,
        splits: buildSplits(),
      });
      navigation.goBack();
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.detail || "Failed to create expense."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentGroup) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5B67CA" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Expense</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Amount */}
        <View style={styles.amountSection}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0.00"
            placeholderTextColor="#B0B0C0"
            maxLength={10}
          />
        </View>

        {/* Description */}
        <TextInput
          style={styles.descriptionInput}
          value={description}
          onChangeText={setDescription}
          placeholder="What was this for?"
          placeholderTextColor="#B0B0C0"
          maxLength={200}
        />

        {/* Paid By */}
        <Text style={styles.sectionLabel}>Paid by</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.payerScroll}
          contentContainerStyle={styles.payerScrollContent}
        >
          {activeMembers.map((m) => {
            const isSelected = paidBy === m.user_id;
            return (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.payerChip,
                  isSelected && styles.payerChipActive,
                ]}
                onPress={() => m.user_id && setPaidBy(m.user_id)}
              >
                <Text
                  style={[
                    styles.payerChipText,
                    isSelected && styles.payerChipTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {m.user_id === user?.id
                    ? "You"
                    : m.email || m.user_id?.slice(0, 8)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Split Type */}
        <Text style={styles.sectionLabel}>Split type</Text>
        <SplitTypeSelector selected={splitType} onSelect={setSplitType} />

        {/* Summary */}
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>{splitSummary}</Text>
        </View>

        {/* Member splits */}
        <View style={styles.membersCard}>
          {members.map((m) => {
            const key = getMemberKey(m);
            return (
              <MemberSplitRow
                key={m.id}
                member={m}
                memberName={getMemberName(m)}
                splitType={splitType}
                value={splitValues[key] || 0}
                computedAmount={getComputedAmount(m)}
                onValueChange={(val) => handleUpdateSplit(key, val)}
                perShareAmount={
                  splitType === "shares" ? perShareAmount : undefined
                }
              />
            );
          })}
        </View>
      </ScrollView>

      {/* Submit */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!canSubmit || submitting) && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={!canSubmit || submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.submitText}>Add Expense</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 56,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8EE",
  },
  backButton: {
    fontSize: 17,
    color: "#5B67CA",
    fontWeight: "600",
    width: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  amountSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
    backgroundColor: "#FFFFFF",
  },
  currencySymbol: {
    fontSize: 36,
    fontWeight: "300",
    color: "#7C7C8D",
    marginRight: 4,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: "700",
    color: "#1A1A2E",
    minWidth: 120,
    textAlign: "center",
  },
  descriptionInput: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#1A1A2E",
    borderWidth: 1,
    borderColor: "#E8E8EE",
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7C7C8D",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 16,
  },
  payerScroll: {
    marginHorizontal: 12,
  },
  payerScrollContent: {
    gap: 8,
    paddingHorizontal: 4,
  },
  payerChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E8E8EE",
  },
  payerChipActive: {
    backgroundColor: "#5B67CA",
    borderColor: "#5B67CA",
  },
  payerChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A2E",
    maxWidth: 120,
  },
  payerChipTextActive: {
    color: "#FFFFFF",
  },
  summaryRow: {
    backgroundColor: "#EDEDFA",
    marginHorizontal: 16,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
  },
  summaryText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#5B67CA",
  },
  membersCard: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8E8EE",
    overflow: "hidden",
  },
  footer: {
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8E8EE",
  },
  submitButton: {
    backgroundColor: "#5B67CA",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
