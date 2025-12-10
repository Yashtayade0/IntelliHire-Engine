import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import FavoritesPage from './pages/FavoritesPage';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { ResumeProvider } from './contexts/ResumeContext';
import { LandingPage } from './pages/LandingPage';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { AuthLayout } from './components/layouts/AuthLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FavoritesProvider>
        <ResumeProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />

              {/* Auth Routes */}
              <Route path="/auth" element={<Navigate to="/auth/login" replace />} />
              <Route
                path="/auth/login"
                element={
                  <AuthLayout title="Welcome back" subtitle="Please enter your details to sign in">
                    <LoginForm />
                  </AuthLayout>
                }
              />
              <Route
                path="/auth/signup"
                element={
                  <AuthLayout title="Create an account" subtitle="Start your intelligent job search today">
                    <SignupForm />
                  </AuthLayout>
                }
              />

              {/* Protected Dashboard Routes */}
              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/upload" element={<UploadPage />} />
                  <Route path="/search" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/job/:id" element={<Dashboard />} /> {/* Placeholder, assuming JobDetail needs integration */}
                  <Route path="/favorites" element={<FavoritesPage />} />
                </Route>
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </ResumeProvider>
      </FavoritesProvider>
    </QueryClientProvider>
  );
}

export default App;
