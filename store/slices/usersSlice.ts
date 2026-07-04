import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PortalUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Invited" | "Suspended";
  lastLogin: string;
}

const initialState: PortalUser[] = [
  { id: "usr-1", name: "Su Su Hlaing", email: "susu@merchant.com", role: "Admin", status: "Active", lastLogin: "03-Jul-2026 10:12" },
  { id: "usr-2", name: "Kyaw Min", email: "kyawmin@merchant.com", role: "Manager", status: "Active", lastLogin: "03-Jul-2026 09:47" },
  { id: "usr-3", name: "Thida Aung", email: "thida@merchant.com", role: "Finance", status: "Active", lastLogin: "02-Jul-2026 16:30" },
  { id: "usr-4", name: "Zaw Zaw", email: "zawzaw@merchant.com", role: "Frontline Staff", status: "Active", lastLogin: "03-Jul-2026 08:55" },
  { id: "usr-5", name: "Hnin Wai", email: "hninwai@merchant.com", role: "Merchant", status: "Active", lastLogin: "04-Jul-2026 08:55" },
];

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    addUser(state, action: PayloadAction<Omit<PortalUser, "id" | "lastLogin">>) {
      state.push({ ...action.payload, id: `usr-${Date.now()}`, lastLogin: "—" });
    },
    updateUser(state, action: PayloadAction<PortalUser>) {
      const i = state.findIndex((u) => u.id === action.payload.id);
      if (i !== -1) state[i] = action.payload;
    },
    deleteUser(state, action: PayloadAction<string>) {
      return state.filter((u) => u.id !== action.payload);
    },
  },
});

export const { addUser, updateUser, deleteUser } = usersSlice.actions;
export default usersSlice.reducer;
