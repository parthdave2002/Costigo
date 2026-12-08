import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Explore from './pages/Explore';
import Home from './pages/Home';
import MyTrips from './pages/MyTrips';
import NotFound from './pages/NotFound';
import Plan from './pages/Plan';
import SignIn from './pages/SignIn';
import TripDetail from './pages/TripDetail';
import Gallery from './pages/Gallery';  
import About from './pages/About';
import { useEffect, useRef, type ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { refreshSession } from './store/slices/authSlice';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useAppSelector((state) => state.auth.user);
  const refreshToken = useAppSelector((state) => state.auth.refreshToken);
  const status = useAppSelector((state) => state.auth.status);
  const location = useLocation();

  if (!user && (status === 'loading' || refreshToken)) {
    return <div className="container-x py-16 text-center text-ink-soft">Checking your session...</div>;
  }
  if (!user) {
    return <Navigate to="/signin" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return <>{children}</>;
}

export default function App() {
  const dispatch = useAppDispatch();
  const refreshToken = useAppSelector((state) => state.auth.refreshToken);
  const checkedSession = useRef(false);

  useEffect(() => {
    if (!checkedSession.current && refreshToken) {
      checkedSession.current = true;
      dispatch(refreshSession());
    }
  }, [dispatch, refreshToken]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="plan" element={<ProtectedRoute><Plan /></ProtectedRoute>} />
        <Route path="explore" element={<Explore />} />
        <Route path="trips" element={<ProtectedRoute><MyTrips /></ProtectedRoute>} />
        <Route path="trips/:id" element={<ProtectedRoute><TripDetail /></ProtectedRoute>} />
        <Route path="signin" element={<SignIn />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
