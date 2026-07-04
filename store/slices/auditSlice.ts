import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuditEntry {
  time: string;
  staff: string;
  module: string;
  action: string;
  ip: string;
}

const initialState: AuditEntry[] = [
  { time: "03-Jul 10:29", staff: "Thida Aung", module: "Transactions", action: "Viewed transaction TXN-88203", ip: "10.20.4.11" },
  { time: "03-Jul 10:16", staff: "Kyaw Min", module: "Transactions", action: "Filtered ledger by status = Pending", ip: "10.20.4.22" },
  { time: "03-Jul 09:58", staff: "Thida Aung", module: "Reports", action: "Exported reconciliation CSV (01–30 Jun)", ip: "10.20.4.11" },
  { time: "03-Jul 09:52", staff: "Kyaw Min", module: "Transactions", action: "Clicked Retry on TXN-88203", ip: "10.20.4.22" },
  { time: "03-Jul 09:20", staff: "Su Su Hlaing", module: "Security", action: "Rotated portal RSA key", ip: "10.20.4.3" },
  { time: "02-Jul 17:41", staff: "Su Su Hlaing", module: "User Management", action: "Changed role of Zaw Zaw to Frontline Staff", ip: "10.20.4.3" },
  { time: "02-Jul 16:30", staff: "Thida Aung", module: "Balance", action: "Viewed Balance & Credit Monitor", ip: "10.20.4.11" },
  { time: "02-Jul 14:05", staff: "Su Su Hlaing", module: "Merchants", action: "Onboarded merchant CB Pay (MCH-10023)", ip: "10.20.4.3" },
  { time: "01-Jul 11:12", staff: "Kyaw Min", module: "Operators", action: "Acknowledged ATOM outage alert", ip: "10.20.4.22" },
  { time: "01-Jul 09:03", staff: "Su Su Hlaing", module: "Security", action: "Logged in", ip: "10.20.4.3" },
];

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {
    addAuditEntry: {
      reducer(state, action: PayloadAction<AuditEntry>) {
        state.unshift(action.payload);
      },
      prepare(staff: string, module: string, action: string) {
        const time = new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
        return { payload: { time, staff, module, action, ip: "10.20.4.—" } };
      },
    },
  },
});

export const { addAuditEntry } = auditSlice.actions;
export default auditSlice.reducer;
