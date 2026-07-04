import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface KeyRotation {
  date: string;
  rotatedBy: string;
  fingerprint: string;
}

interface SecurityState {
  currentFingerprint: string;
  environment: "Production";
  expires: string;
  history: KeyRotation[];
}

const initialState: SecurityState = {
  currentFingerprint: "4A:9F:2C:11:E0:8B:77:D3",
  environment: "Production",
  expires: "12-Aug-2026",
  history: [
    { date: "12-Feb-2026", rotatedBy: "Su Su Hlaing", fingerprint: "4A:9F:2C:11:E0:8B:77:D3" },
    { date: "15-Aug-2025", rotatedBy: "Su Su Hlaing", fingerprint: "D1:22:8E:AC:90:4B:11:F0" },
    { date: "20-Feb-2025", rotatedBy: "System (initial issue)", fingerprint: "77:03:B4:1C:8A:E9:FF:02" },
  ],
};

const securitySlice = createSlice({
  name: "security",
  initialState,
  reducers: {
    rotateKey(state, action: PayloadAction<{ rotatedBy: string }>) {
      const newFp = Array.from({ length: 8 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase()).join(":");
      state.history.unshift({ date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), rotatedBy: action.payload.rotatedBy, fingerprint: newFp });
      state.currentFingerprint = newFp;
      const d = new Date();
      d.setMonth(d.getMonth() + 6);
      state.expires = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    },
  },
});

export const { rotateKey } = securitySlice.actions;
export default securitySlice.reducer;
