import { create } from "zustand";
import type {
  GroupOut,
  GroupDetailOut,
  ExpenseOut,
  BalanceOut,
  SettlementOut,
  ExpenseCreate,
  SettlementCreate,
} from "../types";
import {
  getGroups,
  getGroupDetail,
  createGroup as apiCreateGroup,
  deleteGroup as apiDeleteGroup,
  getGroupExpenses,
  getGroupBalances,
  getGroupSettlements,
  createExpense as apiCreateExpense,
  deleteExpense as apiDeleteExpense,
  recordSettlement as apiRecordSettlement,
} from "../api/api";

interface GroupState {
  groups: GroupOut[];
  currentGroup: GroupDetailOut | null;
  expenses: ExpenseOut[];
  balances: BalanceOut[];
  settlements: SettlementOut[];
  isLoading: boolean;
  error: string | null;

  fetchGroups: () => Promise<void>;
  fetchGroupDetail: (id: string) => Promise<void>;
  fetchExpenses: (groupId: string) => Promise<void>;
  fetchBalances: (groupId: string) => Promise<void>;
  fetchSettlements: (groupId: string) => Promise<void>;
  createGroup: (name: string) => Promise<GroupOut>;
  deleteGroup: (id: string) => Promise<void>;
  createExpense: (data: ExpenseCreate) => Promise<ExpenseOut>;
  deleteExpense: (id: string) => Promise<void>;
  recordSettlement: (data: SettlementCreate) => Promise<SettlementOut>;
  clearCurrent: () => void;
}

export const useGroupStore = create<GroupState>((set, get) => ({
  groups: [],
  currentGroup: null,
  expenses: [],
  balances: [],
  settlements: [],
  isLoading: false,
  error: null,

  fetchGroups: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await getGroups();
      set({ groups: res.items, isLoading: false });
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to fetch groups",
      });
    }
  },

  fetchGroupDetail: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const group = await getGroupDetail(id);
      set({ currentGroup: group, isLoading: false });
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to fetch group detail",
      });
    }
  },

  fetchExpenses: async (groupId: string) => {
    set({ error: null });
    try {
      const res = await getGroupExpenses(groupId);
      set({ expenses: res.items });
    } catch (e: any) {
      set({ error: e?.message || "Failed to fetch expenses" });
    }
  },

  fetchBalances: async (groupId: string) => {
    set({ error: null });
    try {
      const res = await getGroupBalances(groupId);
      set({ balances: res.items });
    } catch (e: any) {
      set({ error: e?.message || "Failed to fetch balances" });
    }
  },

  fetchSettlements: async (groupId: string) => {
    set({ error: null });
    try {
      const res = await getGroupSettlements(groupId);
      set({ settlements: res.items });
    } catch (e: any) {
      set({ error: e?.message || "Failed to fetch settlements" });
    }
  },

  createGroup: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const group = await apiCreateGroup(name);
      set((state) => ({
        groups: [group, ...state.groups],
        isLoading: false,
      }));
      return group;
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to create group",
      });
      throw e;
    }
  },

  deleteGroup: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiDeleteGroup(id);
      set((state) => ({
        groups: state.groups.filter((g) => g.id !== id),
        isLoading: false,
      }));
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to delete group",
      });
      throw e;
    }
  },

  createExpense: async (data: ExpenseCreate) => {
    set({ isLoading: true, error: null });
    try {
      const expense = await apiCreateExpense(data);
      set((state) => ({
        expenses: [expense, ...state.expenses],
        isLoading: false,
      }));
      return expense;
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to create expense",
      });
      throw e;
    }
  },

  deleteExpense: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await apiDeleteExpense(id);
      set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id),
        isLoading: false,
      }));
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to delete expense",
      });
      throw e;
    }
  },

  recordSettlement: async (data: SettlementCreate) => {
    set({ isLoading: true, error: null });
    try {
      const settlement = await apiRecordSettlement(data);
      set((state) => ({
        settlements: [settlement, ...state.settlements],
        isLoading: false,
      }));
      return settlement;
    } catch (e: any) {
      set({
        isLoading: false,
        error: e?.message || "Failed to record settlement",
      });
      throw e;
    }
  },

  clearCurrent: () => {
    set({
      currentGroup: null,
      expenses: [],
      balances: [],
      settlements: [],
      error: null,
    });
  },
}));
