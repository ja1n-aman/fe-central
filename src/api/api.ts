import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ─── Request interceptor: attach JWT ────────────────────────────────────────────
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await SecureStore.getItemAsync("auth_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // SecureStore not available (e.g. web), skip
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 ───────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Dynamic import to avoid circular dependency
      const { useAuthStore } = await import("../store/authStore");
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// ─── Auth ───────────────────────────────────────────────────────────────────────
import type {
  User,
  GroupOut,
  GroupDetailOut,
  GroupMemberOut,
  ExpenseCreate,
  ExpenseUpdate,
  ExpenseOut,
  BalanceOut,
  SettlementOut,
  SettlementCreate,
  PaginatedResponse,
  InviteResponse,
} from "../types";

export async function googleLogin(idToken: string) {
  const { data } = await api.post<{
    access_token: string;
    token_type: string;
    user: User;
  }>("/auth/google", { id_token: idToken });
  return data;
}

export async function getMe() {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

// ─── Groups ────────────────────────────────────────────────────────────────────
export async function createGroup(name: string) {
  const { data } = await api.post<GroupOut>("/groups", { name });
  return data;
}

export async function getGroups(limit = 50, offset = 0) {
  const { data } = await api.get<PaginatedResponse<GroupOut>>("/groups", {
    params: { limit, offset },
  });
  return data;
}

export async function getGroupDetail(id: string) {
  const { data } = await api.get<GroupDetailOut>(`/groups/${id}`);
  return data;
}

export async function deleteGroup(id: string) {
  await api.delete(`/groups/${id}`);
}

export async function getGroupMembers(id: string, limit = 50, offset = 0) {
  const { data } = await api.get<PaginatedResponse<GroupMemberOut>>(
    `/groups/${id}/members`,
    { params: { limit, offset } }
  );
  return data;
}

export async function removeGroupMember(groupId: string, memberId: string) {
  await api.delete(`/groups/${groupId}/members/${memberId}`);
}

// ─── Invites ───────────────────────────────────────────────────────────────────
export async function sendInvite(groupId: string, email: string) {
  const { data } = await api.post<{ detail: string }>(
    `/groups/${groupId}/invite`,
    { email }
  );
  return data;
}

export async function activateInvite(token: string) {
  const { data } = await api.get<InviteResponse>(`/invites/${token}`);
  return data;
}

// ─── Expenses ──────────────────────────────────────────────────────────────────
export async function createExpense(payload: ExpenseCreate) {
  const { data } = await api.post<ExpenseOut>("/expenses", payload);
  return data;
}

export async function getGroupExpenses(
  groupId: string,
  limit = 50,
  offset = 0
) {
  const { data } = await api.get<PaginatedResponse<ExpenseOut>>(
    `/groups/${groupId}/expenses`,
    { params: { limit, offset } }
  );
  return data;
}

export async function updateExpense(id: string, payload: ExpenseUpdate) {
  const { data } = await api.put<ExpenseOut>(`/expenses/${id}`, payload);
  return data;
}

export async function deleteExpense(id: string) {
  await api.delete(`/expenses/${id}`);
}

// ─── Balances ──────────────────────────────────────────────────────────────────
export async function getGroupBalances(groupId: string) {
  const { data } = await api.get<PaginatedResponse<BalanceOut>>(
    `/groups/${groupId}/balances`
  );
  return data;
}

// ─── Settlements ───────────────────────────────────────────────────────────────
export async function recordSettlement(payload: SettlementCreate) {
  const { data } = await api.post<SettlementOut>("/settle", payload);
  return data;
}

export async function getGroupSettlements(
  groupId: string,
  limit = 50,
  offset = 0
) {
  const { data } = await api.get<PaginatedResponse<SettlementOut>>(
    `/groups/${groupId}/settlements`,
    { params: { limit, offset } }
  );
  return data;
}

export default api;
