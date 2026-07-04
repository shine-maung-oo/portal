import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Merchant {
  id: string;
  merchantId: string;
  businessName: string;
  contactEmail: string;
  contactPhone: string;
  status: "Active" | "Suspended" | "Pending Review";
  floatBalance: number;
  creditLimit: number;
  onboardedDate: string;
}

const initialState: Merchant[] = [
  { id: "mch-1", merchantId: "MCH-10021", businessName: "KBZ Bank — Digital Channels", contactEmail: "digitalops@kbzbank.com", contactPhone: "09-4500 12233", status: "Active", floatBalance: 18420000, creditLimit: 20000000, onboardedDate: "14-Jan-2025" },
  { id: "mch-2", merchantId: "MCH-10022", businessName: "Wave Money", contactEmail: "partners@wavemoney.com.mm", contactPhone: "09-4501 88712", status: "Active", floatBalance: 7350000, creditLimit: 10000000, onboardedDate: "02-Mar-2025" },
  { id: "mch-3", merchantId: "MCH-10023", businessName: "CB Pay", contactEmail: "api-support@cbpay.com.mm", contactPhone: "09-4502 33190", status: "Pending Review", floatBalance: 0, creditLimit: 5000000, onboardedDate: "28-Jun-2026" },
  { id: "mch-4", merchantId: "MCH-10024", businessName: "OK Dollar", contactEmail: "ops@okdollar.co", contactPhone: "09-4503 77410", status: "Suspended", floatBalance: 420000, creditLimit: 5000000, onboardedDate: "19-Sep-2024" },
];

const merchantsSlice = createSlice({
  name: "merchants",
  initialState,
  reducers: {
    addMerchant(state, action: PayloadAction<Omit<Merchant, "id" | "merchantId" | "onboardedDate" | "floatBalance">>) {
      const seq = 10020 + state.length + 1;
      state.push({
        ...action.payload,
        id: `mch-${Date.now()}`,
        merchantId: `MCH-${seq}`,
        floatBalance: 0,
        onboardedDate: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      });
    },
    updateMerchant(state, action: PayloadAction<Merchant>) {
      const i = state.findIndex((m) => m.id === action.payload.id);
      if (i !== -1) state[i] = action.payload;
    },
    deleteMerchant(state, action: PayloadAction<string>) {
      return state.filter((m) => m.id !== action.payload);
    },
  },
});

export const { addMerchant, updateMerchant, deleteMerchant } = merchantsSlice.actions;
export default merchantsSlice.reducer;
