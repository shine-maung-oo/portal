import { createSlice } from "@reduxjs/toolkit";

export interface ApiConfig {
  name: string;
  environment: "Production" | "Sandbox";
  createdOn: string;
  lastUsed: string;
  status: "Active" | "Revoked";
}

interface BalanceState {
  floatBalance: number;
  creditLimit: number;
  creditUsed: number;
  trend7d: { day: string; balance: number }[];
  apiConfigs: ApiConfig[];
}

const initialState: BalanceState = {
  floatBalance: 18420000,
  creditLimit: 20000000,
  creditUsed: 16000000,
  trend7d: [
    { day: "27 Jun", balance: 21100000 },
    { day: "28 Jun", balance: 20450000 },
    { day: "29 Jun", balance: 19980000 },
    { day: "30 Jun", balance: 19200000 },
    { day: "01 Jul", balance: 18950000 },
    { day: "02 Jul", balance: 18670000 },
    { day: "03 Jul", balance: 18420000 },
  ],
  apiConfigs: [
    { name: "Production Key", environment: "Production", createdOn: "14-Jan-2025", lastUsed: "03-Jul-2026 10:53", status: "Active" },
    { name: "Sandbox Key", environment: "Sandbox", createdOn: "14-Jan-2025", lastUsed: "29-Jun-2026 15:02", status: "Active" },
    { name: "Legacy Prod Key", environment: "Production", createdOn: "02-Mar-2024", lastUsed: "11-Dec-2025", status: "Revoked" },
  ],
};

const balanceSlice = createSlice({
  name: "balance",
  initialState,
  reducers: {},
});

export default balanceSlice.reducer;
