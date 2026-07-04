import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface BusinessProfile {
  businessName: string;
  registrationNo: string;
  taxId: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
  bankAccount: string;
  notifyOnFailure: boolean;
  notifyDailySummary: boolean;
}

const initialState: BusinessProfile = {
  businessName: "Byte Bridges — AnyTop Merchant Node",
  registrationNo: "MM-YGN-2024-88931",
  taxId: "TIN-004481223",
  address: "No. 42, Bo Aung Kyaw Street, Kyauktada Tsp, Yangon",
  contactEmail: "ops@bytebridges.example",
  contactPhone: "09-2000 11223",
  bankAccount: "KBZ Bank •••• 4471",
  notifyOnFailure: true,
  notifyDailySummary: false,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    updateProfile(state, action: PayloadAction<Partial<BusinessProfile>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { updateProfile } = profileSlice.actions;
export default profileSlice.reducer;
