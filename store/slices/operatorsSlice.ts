import { createSlice } from "@reduxjs/toolkit";

export interface Operator {
  name: string;
  volume: number;
  status: "up" | "down";
  latencyMs: number;
  uptime30d: number;
  lastIncident: string;
}

const initialState: Operator[] = [
  { name: "MPT", volume: 4200, status: "up", latencyMs: 340, uptime30d: 99.92, lastIncident: "12-Jun-2026" },
  { name: "Ooredoo", volume: 3100, status: "up", latencyMs: 410, uptime30d: 99.81, lastIncident: "28-May-2026" },
  { name: "ATOM", volume: 1800, status: "down", latencyMs: 0, uptime30d: 97.40, lastIncident: "Today, 09:50" },
  { name: "Mytel", volume: 2600, status: "up", latencyMs: 380, uptime30d: 99.95, lastIncident: "03-Apr-2026" },
];

const operatorsSlice = createSlice({
  name: "operators",
  initialState,
  reducers: {},
});

export default operatorsSlice.reducer;
