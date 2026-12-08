import { combineReducers, configureStore } from '@reduxjs/toolkit';
import auth from './slices/authSlice';
import planner from './slices/plannerSlice';
import trips from './slices/tripsSlice';
import destinations from './slices/destinationsSlice';

const rootReducer = combineReducers({ planner, trips, auth, destinations });
export type RootState = ReturnType<typeof rootReducer>;

const KEY = 'wayfare:v1';

function load(): Partial<RootState> | undefined {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Partial<RootState>) : undefined;
  } catch {
    return undefined;
  }
}

export const store = configureStore({ reducer: rootReducer, preloadedState: load() });

store.subscribe(() => {
  try {
    const { trips, auth } = store.getState();
    localStorage.setItem(KEY, JSON.stringify({
      trips,
      auth: {
        user: auth.user,
        accessToken: auth.accessToken,
        refreshToken: auth.refreshToken,
        status: 'idle',
        error: null,
      },
    }));
  } catch {
    /* storage full or unavailable: the app still works for this session */
  }
});

export type AppDispatch = typeof store.dispatch;
