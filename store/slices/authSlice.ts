import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CurrentUser {
  name: string;
  email: string;
  role: string;
}

interface AuthState {
  isAuthenticated: boolean;
  currentUser: CurrentUser | null;
  error: string | null;
}

const initialState: AuthState = { isAuthenticated: false, currentUser: null, error: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<CurrentUser>) {
      state.isAuthenticated = true;
      state.currentUser = action.payload;
      state.error = null;
    },
    loginFailed(state, action: PayloadAction<string>) {
      state.isAuthenticated = false;
      state.currentUser = null;
      state.error = action.payload;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.currentUser = null;
      state.error = null;
    },
  },
});

export const { loginSuccess, loginFailed, logout } = authSlice.actions;
export default authSlice.reducer;
