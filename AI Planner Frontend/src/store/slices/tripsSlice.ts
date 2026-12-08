import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Activity, Trip, TransportMode } from '@/types';
import { apiRequest } from '@/services/api';
import { computeTotals } from '@/utils/budget';
import { generateTrip } from './plannerSlice';

interface TripsState {
  items: Trip[];
}

export const fetchTrips = createAsyncThunk<Trip[], void, { rejectValue: string; state: { auth: { accessToken: string | null } } }>(
  'trips/fetchTrips',
  async (_, { getState, rejectWithValue }) => {
    const accessToken = getState().auth.accessToken;
    if (!accessToken) return rejectWithValue('Sign in to load your trips.');
    try {
      return await apiRequest<Trip[]>('/trips', {}, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not load trips.');
    }
  },
);

export const removeTrip = createAsyncThunk<string, string, { rejectValue: string; state: { auth: { accessToken: string | null } } }>(
  'trips/removeTrip',
  async (id, { getState, rejectWithValue }) => {
    const accessToken = getState().auth.accessToken;
    try {
      if (accessToken) await apiRequest<void>(`/trips/${id}`, { method: 'DELETE' }, accessToken);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not delete trip.');
    }
  },
);

export const setTransport = createAsyncThunk<Trip, { id: string; mode: TransportMode }, { rejectValue: string; state: { auth: { accessToken: string | null }; trips: TripsState } }>(
  'trips/setTransport',
  async ({ id, mode }, { getState, rejectWithValue }) => {
    const state = getState();
    const accessToken = state.auth.accessToken;
    try {
      if (!accessToken) {
        const current = state.trips.items.find((item) => item.id === id);
        if (!current) throw new Error('Trip not found.');
        const trip = structuredClone(current);
        trip.selectedTransport = mode;
        const totals = computeTotals(trip);
        trip.budget = totals.budget; trip.verdict = totals.verdict; trip.tips = totals.tips;
        return trip;
      }
      return await apiRequest<Trip>(`/trips/${id}`, { method: 'PATCH', body: JSON.stringify({ selectedTransport: mode }) }, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not update transport.');
    }
  },
);

export const changeHotel = createAsyncThunk<Trip, { id: string; hotelId: string }, { rejectValue: string; state: { auth: { accessToken: string | null }; trips: TripsState } }>(
  'trips/changeHotel',
  async ({ id, hotelId }, { getState, rejectWithValue }) => {
    const state = getState();
    const accessToken = state.auth.accessToken;
    try {
      if (!accessToken) {
        const current = state.trips.items.find((item) => item.id === id);
        if (!current) throw new Error('Trip not found.');
        const trip = structuredClone(current);
        const hotel = trip.hotelOptions?.find((item) => item.id === hotelId);
        if (!hotel) throw new Error('That hotel is not available for this trip.');
        trip.hotel = hotel;
        const totals = computeTotals(trip);
        trip.budget = totals.budget; trip.verdict = totals.verdict; trip.tips = totals.tips;
        return trip;
      }
      return await apiRequest<Trip>(`/trips/${id}`, { method: 'PATCH', body: JSON.stringify({ hotelId }) }, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not update hotel.');
    }
  },
);

export const addActivity = createAsyncThunk<Trip, { id: string; day: number; activity: Activity }, { rejectValue: string; state: { auth: { accessToken: string | null }; trips: TripsState } }>(
  'trips/addActivity',
  async ({ id, day, activity }, { getState, rejectWithValue }) => {
    const state = getState();
    const accessToken = state.auth.accessToken;
    try {
      if (!accessToken) {
        const current = state.trips.items.find((item) => item.id === id);
        if (!current) throw new Error('Trip not found.');
        const trip = structuredClone(current);
        const selectedDay = trip.days.find((item) => item.day === day);
        if (!selectedDay) throw new Error('Day not found.');
        if (!selectedDay.activities.some((item) => item.placeId === activity.placeId)) {
          selectedDay.activities.push(activity);
        }
        const totals = computeTotals(trip);
        trip.budget = totals.budget; trip.verdict = totals.verdict; trip.tips = totals.tips;
        return trip;
      }
      return await apiRequest<Trip>(`/trips/${id}`, { method: 'PATCH', body: JSON.stringify({ addActivities: [{ day, activity }] }) }, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not add activity.');
    }
  },
);

export const removeActivity = createAsyncThunk<Trip, { id: string; day: number; placeId: string }, { rejectValue: string; state: { auth: { accessToken: string | null }; trips: TripsState } }>(
  'trips/removeActivity',
  async ({ id, day, placeId }, { getState, rejectWithValue }) => {
    const state = getState();
    const accessToken = state.auth.accessToken;
    try {
      if (!accessToken) {
        const current = state.trips.items.find((item) => item.id === id);
        if (!current) throw new Error('Trip not found.');
        const trip = structuredClone(current);
        const selectedDay = trip.days.find((item) => item.day === day);
        if (selectedDay) selectedDay.activities = selectedDay.activities.filter((activity) => activity.placeId !== placeId);
        const totals = computeTotals(trip);
        trip.budget = totals.budget; trip.verdict = totals.verdict; trip.tips = totals.tips;
        return trip;
      }
      return await apiRequest<Trip>(`/trips/${id}`, { method: 'PATCH', body: JSON.stringify({ removeActivities: [{ day, placeId }] }) }, accessToken);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not remove activity.');
    }
  },
);

const tripsSlice = createSlice({
  name: 'trips',
  initialState: { items: [] } as TripsState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(generateTrip.fulfilled, (s, a) => { s.items.unshift(a.payload); });
    b.addCase(fetchTrips.fulfilled, (s, a) => { s.items = a.payload; });
    b.addCase(removeTrip.fulfilled, (s, a) => { s.items = s.items.filter((trip) => trip.id !== a.payload); });
    b.addMatcher((action) => setTransport.fulfilled.match(action) || changeHotel.fulfilled.match(action) || addActivity.fulfilled.match(action) || removeActivity.fulfilled.match(action), (state, action) => {
      const trip = action.payload as Trip;
      const index = state.items.findIndex((item) => item.id === trip.id);
      if (index >= 0) state.items[index] = trip;
      else state.items.unshift(trip);
    });
  },
});

export default tripsSlice.reducer;
