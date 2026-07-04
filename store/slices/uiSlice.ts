import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UiState {
  view: string;
  sidebarCollapsed: boolean;
  mobileOpen: boolean;
  userMgmtOpen: boolean;
}

const initialState: UiState = {
  view: "dashboard",
  sidebarCollapsed: false,
  mobileOpen: false,
  userMgmtOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setView(state, action: PayloadAction<string>) {
      state.view = action.payload;
      state.mobileOpen = false;
    },
    toggleSidebarCollapsed(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    toggleMobileSidebar(state) {
      state.mobileOpen = !state.mobileOpen;
    },
    closeMobileSidebar(state) {
      state.mobileOpen = false;
    },
    toggleUserMgmtGroup(state) {
      state.userMgmtOpen = !state.userMgmtOpen;
    },
  },
});

export const { setView, toggleSidebarCollapsed, toggleMobileSidebar, closeMobileSidebar, toggleUserMgmtGroup } = uiSlice.actions;
export default uiSlice.reducer;
