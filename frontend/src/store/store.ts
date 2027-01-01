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
(window as any).store = store;