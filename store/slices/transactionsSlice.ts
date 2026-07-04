import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Transaction {
  id: string;
  phone: string;
  merchant: string;
  operator: string;
  channel: "API" | "Portal";
  amount: number;
  fee: number;
  status: "Success" | "Failed" | "Pending";
  time: string;
}

const initialState: Transaction[] = [
  { id: "TXN-88201", phone: "09-4211 33021", merchant: "KBZ Bank", operator: "MPT", channel: "API", amount: 5000, fee: 50, status: "Success", time: "03-Jul 09:41" },
  { id: "TXN-88202", phone: "09-7743 88210", merchant: "Wave Money", operator: "Ooredoo", channel: "API", amount: 3000, fee: 30, status: "Failed", time: "03-Jul 09:44" },
  { id: "TXN-88203", phone: "09-9931 20044", merchant: "KBZ Bank", operator: "ATOM", channel: "API", amount: 10000, fee: 100, status: "Failed", time: "03-Jul 09:52" },
  { id: "TXN-88204", phone: "09-2201 99871", merchant: "OK Dollar", operator: "Mytel", channel: "API", amount: 2000, fee: 20, status: "Success", time: "03-Jul 10:03" },
  { id: "TXN-88205", phone: "09-5540 11298", merchant: "KBZ Bank", operator: "MPT", channel: "Portal", amount: 5000, fee: 50, status: "Success", time: "03-Jul 10:10" },
  { id: "TXN-88206", phone: "09-6612 33409", merchant: "Wave Money", operator: "Ooredoo", channel: "API", amount: 1000, fee: 10, status: "Pending", time: "03-Jul 10:16" },
  { id: "TXN-88207", phone: "09-8871 00234", merchant: "KBZ Bank", operator: "Mytel", channel: "API", amount: 3000, fee: 30, status: "Success", time: "03-Jul 10:22" },
  { id: "TXN-88208", phone: "09-3320 87651", merchant: "Wave Money", operator: "ATOM", channel: "API", amount: 5000, fee: 50, status: "Failed", time: "03-Jul 10:29" },
  { id: "TXN-88209", phone: "09-1187 44902", merchant: "KBZ Bank", operator: "MPT", channel: "Portal", amount: 2000, fee: 20, status: "Success", time: "03-Jul 10:35" },
  { id: "TXN-88210", phone: "09-6650 21837", merchant: "OK Dollar", operator: "Ooredoo", channel: "API", amount: 10000, fee: 100, status: "Success", time: "03-Jul 10:41" },
  { id: "TXN-88211", phone: "09-4471 09955", merchant: "KBZ Bank", operator: "Mytel", channel: "API", amount: 3000, fee: 30, status: "Pending", time: "03-Jul 10:48" },
  { id: "TXN-88212", phone: "09-7789 44210", merchant: "Wave Money", operator: "MPT", channel: "API", amount: 5000, fee: 50, status: "Success", time: "03-Jul 10:53" },
];

const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    retryStarted(state, action: PayloadAction<string>) {
      const tx = state.find((t) => t.id === action.payload);
      if (tx) tx.status = "Pending";
    },
    retryResolved(state, action: PayloadAction<string>) {
      const tx = state.find((t) => t.id === action.payload);
      if (tx) tx.status = "Success";
    },
  },
});

export const { retryStarted, retryResolved } = transactionsSlice.actions;
export default transactionsSlice.reducer;
