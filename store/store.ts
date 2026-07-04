import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import uiReducer from "./slices/uiSlice";
import usersReducer from "./slices/usersSlice";
import rolesReducer from "./slices/rolesSlice";
import permissionsReducer from "./slices/permissionsSlice";
import merchantsReducer from "./slices/merchantsSlice";
import transactionsReducer from "./slices/transactionsSlice";
import auditReducer from "./slices/auditSlice";
import operatorsReducer from "./slices/operatorsSlice";
import balanceReducer from "./slices/balanceSlice";
import securityReducer from "./slices/securitySlice";
import profileReducer from "./slices/profileSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      users: usersReducer,
      roles: rolesReducer,
      permissions: permissionsReducer,
      merchants: merchantsReducer,
      transactions: transactionsReducer,
      audit: auditReducer,
      operators: operatorsReducer,
      balance: balanceReducer,
      security: securityReducer,
      profile: profileReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
