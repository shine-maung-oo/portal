import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export const ROLE_SCOPE: Record<string, string[]> = {
  Admin: ["dashboard", "transactions", "reports", "audit", "balance", "operators", "admin", "security", "profile"],
  Manager: ["dashboard", "transactions", "operators", "audit", "profile"],
  Finance: ["dashboard", "reports", "balance", "profile"],
  "Frontline Staff": ["dashboard", "transactions", "profile"],
  Merchant: ["dashboard", "transactions", "reports", "balance", "profile"],
};

interface RoleState {
  role: keyof typeof ROLE_SCOPE;
  view: string;
}

const initialState: RoleState = { role: "Admin", view: "dashboard" };

const roleSlice = createSlice({
  name: "role",
  initialState,
  reducers: {
    setRole(state, action: PayloadAction<string>) {
      state.role = action.payload as RoleState["role"];
      if (!ROLE_SCOPE[state.role].includes(state.view)) state.view = "dashboard";
    },
    setView(state, action: PayloadAction<string>) {
      state.view = action.payload;
    },
  },
});

export const { setRole, setView } = roleSlice.actions;
export default roleSlice.reducer;
