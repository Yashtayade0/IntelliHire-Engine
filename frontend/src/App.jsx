import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import UploadPage from './pages/UploadPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import { FavoritesProvider } from './contexts/FavoritesContext.jsx';
import { ResumeProvider } from './contexts/ResumeContext.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LoginForm } from './components/auth/LoginForm.jsx';
import { SignupForm } from './components/auth/SignupForm.jsx';
import { AuthLayout } from './components/layouts/AuthLayout.jsx';
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx';

const queryClient = new QueryClient();

function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<FavoritesProvider>
				<ResumeProvider>
					<Router>
						<Routes>
							<Route path="/" element={<LandingPage />} />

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

							<Route element={<ProtectedRoute />}>
								<Route element={<Layout />}>
									<Route path="/dashboard" element={<Dashboard />} />
									<Route path="/upload" element={<UploadPage />} />
									<Route path="/search" element={<SearchPage />} />
									<Route path="/job/:id" element={<Dashboard />} />
									<Route path="/favorites" element={<FavoritesPage />} />
								</Route>
							</Route>

							<Route path="*" element={<Navigate to="/" replace />} />
						</Routes>
					</Router>
				</ResumeProvider>
			</FavoritesProvider>
		</QueryClientProvider>
	);
}

export default App;
