import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const PAGE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  transactions: "Transactions",
  reports: "Financial Reports",
  audit: "Audit Logs",
  balance: "Balance & Credit",
  operators: "Operator Status",
  merchants: "Merchants",
  users: "User Management · Users",
  roles: "User Management · Roles",
  permissions: "User Management · Permissions",
  security: "Security · Keys",
  profile: "Profile",
};

export type PermissionsState = Record<string, string[]>;

const initialState: PermissionsState = {
  Admin: Object.keys(PAGE_LABELS),
  Manager: ["dashboard", "transactions", "operators", "audit", "profile"],
  Finance: ["dashboard", "reports", "balance", "profile"],
  "Frontline Staff": ["dashboard", "transactions", "profile"],
  Merchant: ["dashboard", "transactions", "reports", "balance", "profile"],
};

const permissionsSlice = createSlice({
  name: "permissions",
  initialState,
  reducers: {
    togglePermission(state, action: PayloadAction<{ role: string; page: string }>) {
      const { role, page } = action.payload;
      const current = state[role] || [];
      state[role] = current.includes(page) ? current.filter((p) => p !== page) : [...current, page];
    },
    addRolePermissions(state, action: PayloadAction<string>) {
      if (!state[action.payload]) state[action.payload] = [];
    },
    removeRolePermissions(state, action: PayloadAction<string>) {
      delete state[action.payload];
    },
    renameRolePermissions(state, action: PayloadAction<{ oldName: string; newName: string }>) {
      const { oldName, newName } = action.payload;
      if (state[oldName] && oldName !== newName) {
        state[newName] = state[oldName];
        delete state[oldName];
      }
    },
  },
});

export const { togglePermission, addRolePermissions, removeRolePermissions, renameRolePermissions } = permissionsSlice.actions;
export default permissionsSlice.reducer;
