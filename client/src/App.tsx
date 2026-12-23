import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { GeneratorPage } from './pages/GeneratorPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { WrappedPage } from './pages/WrappedPage';
import { GamesPage } from './pages/GamesPage';
import { HallPage } from './pages/HallPage';
import { ProfilePage } from './pages/ProfilePage';

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="/forgot-password" element={<AuthPage mode="forgot" />} />
    <Route path="/app" element={<Protected><AppLayout /></Protected>}>
      <Route index element={<DashboardPage />} />
      <Route path="generate" element={<GeneratorPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="wrapped" element={<WrappedPage />} />
      <Route path="play" element={<GamesPage />} />
      <Route path="history" element={<HallPage />} />
      <Route path="profile" element={<ProfilePage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
