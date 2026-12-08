import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '@/services/api';
import type { User } from '@/types';

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends AuthCredentials {
  name: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  status: 'idle' | 'loading';
  error: string | null;
}

const initialState: AuthState = { user: null, accessToken: null, refreshToken: null, status: 'idle', error: null };

const authRequest = async (path: string, body: object): Promise<AuthResponse> =>
  apiRequest<AuthResponse>(path, { method: 'POST', body: JSON.stringify(body) });

export const login = createAsyncThunk<AuthResponse, AuthCredentials, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try { return await authRequest('/auth/login', credentials); }
    catch (error) { return rejectWithValue(error instanceof Error ? error.message : 'Sign in failed.'); }
  },
);

export const register = createAsyncThunk<AuthResponse, RegisterCredentials, { rejectValue: string }>(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try { return await authRequest('/auth/register', credentials); }
    catch (error) { return rejectWithValue(error instanceof Error ? error.message : 'Registration failed.'); }
  },
);

export const refreshSession = createAsyncThunk<AuthResponse, void, { rejectValue: string; state: { auth: AuthState } }>(
  'auth/refresh',
  async (_, { getState, rejectWithValue }) => {
    const refreshToken = getState().auth.refreshToken;
    if (!refreshToken) return rejectWithValue('No saved session.');
    try { return await authRequest('/auth/refresh', { refreshToken }); }
    catch (error) { return rejectWithValue(error instanceof Error ? error.message : 'Your session expired.'); }
  },
);

export const logout = createAsyncThunk<void, void, { rejectValue: string; state: { auth: AuthState } }>(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    const { accessToken } = getState().auth;
    try {
      if (accessToken) await apiRequest<void>('/auth/logout', { method: 'POST' }, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Logout failed.');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signOut(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.error = null;
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout.fulfilled, (state) => {
        state.user = null; state.accessToken = null; state.refreshToken = null; state.error = null;
      })
      .addCase(logout.rejected, (state) => {
        state.user = null; state.accessToken = null; state.refreshToken = null;
      })
      .addMatcher((action) => login.pending.match(action) || register.pending.match(action) || refreshSession.pending.match(action), (state) => {
        state.status = 'loading'; state.error = null;
      })
      .addMatcher((action) => login.fulfilled.match(action) || register.fulfilled.match(action) || refreshSession.fulfilled.match(action), (state, action) => {
        state.status = 'idle'; state.error = null;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
      })
      .addMatcher((action) => login.rejected.match(action) || register.rejected.match(action) || refreshSession.rejected.match(action), (state, action) => {
        state.status = 'idle';
        if (refreshSession.rejected.match(action)) {
          state.user = null; state.accessToken = null; state.refreshToken = null;
        }
        state.error = action.payload ?? action.error.message ?? 'Authentication failed.';
      });
  },
});

export const { signOut, clearError } = authSlice.actions;
export default authSlice.reducer;
