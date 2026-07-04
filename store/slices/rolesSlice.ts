import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Role {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
}

const initialState: Role[] = [
  { id: "role-admin", name: "Admin", description: "Full access to every portal module, including user, role, and merchant management.", isSystem: true },
  { id: "role-manager", name: "Manager", description: "Operational oversight — transactions, operator health, and audit visibility.", isSystem: true },
  { id: "role-finance", name: "Finance", description: "Financial reporting, reconciliation exports, and balance/credit monitoring.", isSystem: true },
  { id: "role-frontline", name: "Frontline Staff", description: "Front-line support — can view and retry transactions only.", isSystem: true },
  { id: "role-merchant", name: "Merchant", description: "B2B API-consumer permission group. Merchant accounts authenticate via the B2B API, not this staff portal — kept separate from portal Users.", isSystem: true },
];

const rolesSlice = createSlice({
  name: "roles",
  initialState,
  reducers: {
    addRole(state, action: PayloadAction<{ name: string; description: string }>) {
      state.push({ id: `role-${Date.now()}`, name: action.payload.name, description: action.payload.description, isSystem: false });
    },
    updateRole(state, action: PayloadAction<{ id: string; name: string; description: string }>) {
      const r = state.find((x) => x.id === action.payload.id);
      if (r && !r.isSystem) { r.name = action.payload.name; r.description = action.payload.description; }
      else if (r) { r.description = action.payload.description; } // system roles: description editable, name locked
    },
    deleteRole(state, action: PayloadAction<string>) {
      return state.filter((x) => x.id !== action.payload);
    },
  },
});

export const { addRole, updateRole, deleteRole } = rolesSlice.actions;
export default rolesSlice.reducer;
