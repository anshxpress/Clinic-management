import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import dataAppReducer from "./dataAppSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dataApp: dataAppReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
for (const key of ["token","userid","userType","userName"]) localStorage.removeItem(key);