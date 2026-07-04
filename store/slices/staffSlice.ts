import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Staff {
  name: string;
  email: string;
  role: "Admin" | "Manager" | "Finance" | "Frontline Staff";
}

const initialState: Staff[] = [
  { name: "Su Su Hlaing", email: "susu@merchant.com", role: "Admin" },
  { name: "Kyaw Min", email: "kyawmin@merchant.com", role: "Manager" },
  { name: "Thida Aung", email: "thida@merchant.com", role: "Finance" },
  { name: "Zaw Zaw", email: "zawzaw@merchant.com", role: "Frontline Staff" },
];

const staffSlice = createSlice({
  name: "staff",
  initialState,
  reducers: {
    updateStaffRole(state, action: PayloadAction<{ email: string; role: Staff["role"] }>) {
      const s = state.find((x) => x.email === action.payload.email);
      if (s) s.role = action.payload.role;
    },
  },
});

export const { updateStaffRole } = staffSlice.actions;
export default staffSlice.reducer;
