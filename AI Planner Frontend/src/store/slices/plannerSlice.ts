import { createAction, createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { generateTrip as generate } from '@/services/aiService';
import type { Trip, TripPreferences } from '@/types';

export const defaultPrefs: TripPreferences = {
  origin: 'Ahmedabad',
  destination: 'goa',
  days: 5,
  budget: 25000,
  travelers: 2,
  styles: ['Adventure', 'Relaxation'],
  startDate: '',
};

const setStep = createAction<number>('planner/setStep');

export const generateTrip = createAsyncThunk<Trip, TripPreferences, { rejectValue: string }>(
  'planner/generateTrip',
  async (prefs, { dispatch, rejectWithValue }) => {
    try {
      return await generate(prefs, (i) => dispatch(setStep(i)));
    } catch (e) {
      return rejectWithValue(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    }
  },
);

interface PlannerState {
  prefs: TripPreferences;
  status: 'idle' | 'loading' | 'failed';
  step: number;
  error: string | null;
}

const initialState: PlannerState = { prefs: defaultPrefs, status: 'idle', step: 0, error: null };

const plannerSlice = createSlice({
  name: 'planner',
  initialState,
  reducers: {
    setPrefs(state, action: PayloadAction<Partial<TripPreferences>>) {
      state.prefs = { ...state.prefs, ...action.payload };
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(setStep, (s, a) => { s.step = a.payload; })
      .addCase(generateTrip.pending, (s) => { s.status = 'loading'; s.step = 0; s.error = null; })
      .addCase(generateTrip.fulfilled, (s) => { s.status = 'idle'; })
      .addCase(generateTrip.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload ?? 'Something went wrong.'; });
  },
});

export const { setPrefs, clearError } = plannerSlice.actions;
export default plannerSlice.reducer;
