import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '@/services/api';
import type { DestinationData, Origin } from '@/types';

interface DestinationsState {
  items: DestinationData[];
  origins: Origin[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: DestinationsState = { items: [], origins: [], status: 'idle', error: null };

interface CatalogResponse {
  destinations: DestinationData[];
  origins: Origin[];
}

export const fetchDestinations = createAsyncThunk<CatalogResponse, void, { rejectValue: string }>(
  'destinations/fetchDestinations',
  async (_, { rejectWithValue }) => {
    try {
      const [destinations, origins] = await Promise.all([
        apiRequest<DestinationData[]>('/destinations'),
        apiRequest<Origin[]>('/destinations/origins'),
      ]);
      return { destinations, origins };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not load destinations.');
    }
  },
);

const destinationsSlice = createSlice({
  name: 'destinations',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDestinations.pending, (state) => {
        state.status = 'loading'; state.error = null;
      })
      .addCase(fetchDestinations.fulfilled, (state, action) => {
        state.status = 'succeeded'; state.items = action.payload.destinations; state.origins = action.payload.origins;
      })
      .addCase(fetchDestinations.rejected, (state, action) => {
        state.status = 'failed'; state.error = action.payload ?? 'Could not load destinations.';
      });
  },
});

export default destinationsSlice.reducer;
