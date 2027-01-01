// src/store/authSlice.ts
import { createSlice, type PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

// Export the interfaces so they can be used elsewhere
export interface PersistedUser {
  userId: number|string;
  userType: "admin" | "user" | "technician" | "doctor" | "reception" | "accounts" | "lab" | "pharmacy";
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: PersistedUser | null;
  loginStatus: boolean;
  userRole: PersistedUser["userType"] | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  loginStatus: false,
  userRole: null,
};

export const restoreFromStorage = createAsyncThunk(
  "auth/restoreFromStorage",
  async (_, { dispatch }) => {
    const rawToken = sessionStorage.getItem("token");
    const rawUserId = sessionStorage.getItem("userid");
    const rawUserType = sessionStorage.getItem("userType");
    if (!rawToken || !rawUserId || !rawUserType) return;

    try {
      const { exp }: { exp: number } = jwtDecode(rawToken);
      if (exp * 1000 > Date.now()) {
        dispatch(
          authSlice.actions.login({
            token: rawToken,
            user: {
              userId: rawUserId,
              userType: rawUserType as PersistedUser["userType"],
            },
          })
        );
      } else {
        dispatch(authSlice.actions.logout());
      }
    } catch {
      dispatch(authSlice.actions.logout());
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login(
      state,
      action: PayloadAction<{ token: string; user: PersistedUser }>
    ) {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.userRole = action.payload.user.userType;
      state.loginStatus = true;

      sessionStorage.setItem("token", action.payload.token);
      sessionStorage.setItem("userid", String(action.payload.user.userId));
      sessionStorage.setItem("userType", action.payload.user.userType);
    },
    logout(state) {
      Object.assign(state, initialState);
      state.loginStatus = false;
      sessionStorage.clear();
    },
    setLoginStatus(state, action: PayloadAction<AuthState["loginStatus"]>) {
      state.loginStatus = action.payload;
    },
  },
});

export const { login, logout, setLoginStatus } = authSlice.actions;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectUserRole = (state: { auth: AuthState }) => state.auth.userRole;
export const selectLoginStatus = (state: { auth: AuthState }) => state.auth.loginStatus;

export default authSlice.reducer;