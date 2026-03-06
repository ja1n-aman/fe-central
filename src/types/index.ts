// ─── User ──────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  google_id: string;
  created_at: string;
}

// ─── Groups ────────────────────────────────────────────────────────────────────
export interface GroupOut {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
}

export type MemberStatus = "active" | "pending";

export interface GroupMemberOut {
  id: string;
  group_id: string;
  user_id: string | null;
  email: string | null;
  status: MemberStatus;
  joined_at: string | null;
}

export interface GroupDetailOut extends GroupOut {
  members: GroupMemberOut[];
}

// ─── Invites ───────────────────────────────────────────────────────────────────
export interface InviteResponse {
  detail: string;
  group_id?: string;
}

// ─── Expenses ──────────────────────────────────────────────────────────────────
export type SplitType = "equal" | "exact" | "percentage" | "shares";

export interface ExpenseSplitIn {
  user_id?: string;
  email?: string;
  value: number;
}

export interface ExpenseCreate {
  group_id: string;
  description: string;
  amount: number;
  paid_by: string;
  split_type: SplitType;
  splits: ExpenseSplitIn[];
}

export interface ExpenseUpdate {
  description?: string;
  amount?: number;
  paid_by?: string;
  split_type?: SplitType;
  splits?: ExpenseSplitIn[];
}

export interface ExpenseSplitOut {
  id: string;
  expense_id: string;
  user_id: string | null;
  email: string | null;
  value: number;
  actual_amount: number;
  status: "active" | "pending";
}

export interface ExpenseOut {
  id: string;
  group_id: string;
  description: string;
  amount: number;
  paid_by: string;
  split_type: string;
  created_at: string;
  updated_at: string | null;
  splits: ExpenseSplitOut[];
}

// ─── Balances ──────────────────────────────────────────────────────────────────
export interface BalanceOut {
  group_id: string;
  from_user: string;
  to_user: string;
  amount: number;
  last_updated: string;
}

// ─── Settlements ───────────────────────────────────────────────────────────────
export interface SettlementCreate {
  group_id: string;
  to_user: string;
  amount: number;
}

export interface SettlementOut {
  id: string;
  group_id: string;
  from_user: string;
  to_user: string;
  amount: number;
  settled_at: string;
}

// ─── Generic Paginated Response ────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

// ─── Navigation Params ─────────────────────────────────────────────────────────
export type RootStackParamList = {
  Login: undefined;
  App: undefined;
  InviteActivate: { token: string };
};

export type HomeStackParamList = {
  Dashboard: undefined;
  GroupDetail: { groupId: string };
  AddExpense: { groupId: string };
  Settle: {
    groupId: string;
    fromUser: string;
    toUser: string;
    currentAmount: number;
  };
};

export type AppTabParamList = {
  Home: undefined;
  Activity: undefined;
  Profile: undefined;
};
