import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../types";
import { useGroupStore } from "../store/groupStore";
import { formatCurrency } from "../utils/formatCurrency";

type Nav = NativeStackNavigationProp<HomeStackParamList, "Settle">;
type Route = RouteProp<HomeStackParamList, "Settle">;

export default function SettleScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId, fromUser, toUser, currentAmount } = route.params;
  const { recordSettlement } = useGroupStore();

  const [amount, setAmount] = useState(String(currentAmount));
  const [submitting, setSubmitting] = useState(false);

  const parsedAmount = parseFloat(amount) || 0;

  const handleSettle = async () => {
    if (parsedAmount <= 0) {
      Alert.alert("Error", "Amount must be greater than 0.");
      return;
    }

    Alert.alert(
      "Confirm Settlement",
      `Settle ${formatCurrency(parsedAmount)}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            setSubmitting(true);
            try {
              await recordSettlement({
                group_id: groupId,
                to_user: toUser,
                amount: parsedAmount,
              });
              Alert.alert("Success", "Settlement recorded!", [
                { text: "OK", onPress: () => navigation.goBack() },
              ]);
            } catch (e: any) {
              Alert.alert(
                "Error",
                e?.response?.data?.detail || "Failed to record settlement."
              );
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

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
        <Text style={styles.headerTitle}>Settle Up</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🤝</Text>
        </View>

        <Text style={styles.subtitle}>
          Settling with <Text style={styles.bold}>{toUser.slice(0, 8)}…</Text>
        </Text>

        <Text style={styles.label}>Current balance</Text>
        <Text style={styles.currentAmount}>
          {formatCurrency(currentAmount)}
        </Text>

        <Text style={styles.label}>Settlement amount</Text>
        <View style={styles.amountRow}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0.00"
            placeholderTextColor="#B0B0C0"
            maxLength={10}
            autoFocus
          />
        </View>

        <TouchableOpacity
          style={[
            styles.settleButton,
            (parsedAmount <= 0 || submitting) && styles.disabledButton,
          ]}
          onPress={handleSettle}
          disabled={parsedAmount <= 0 || submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.settleButtonText}>
              Settle {formatCurrency(parsedAmount)}
            </Text>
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
  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#E8FAF0",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  icon: {
    fontSize: 36,
  },
  subtitle: {
    fontSize: 18,
    color: "#1A1A2E",
    marginBottom: 32,
  },
  bold: {
    fontWeight: "700",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7C7C8D",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  currentAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: "#E74C3C",
    marginBottom: 32,
    alignSelf: "flex-start",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: "#5B67CA",
    width: "100%",
    marginBottom: 32,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: "300",
    color: "#7C7C8D",
    marginRight: 4,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: "700",
    color: "#1A1A2E",
    paddingVertical: 8,
  },
  settleButton: {
    backgroundColor: "#2ECC71",
    borderRadius: 12,
    paddingVertical: 16,
    width: "100%",
    alignItems: "center",
    shadowColor: "#2ECC71",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    opacity: 0.5,
  },
  settleButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});
