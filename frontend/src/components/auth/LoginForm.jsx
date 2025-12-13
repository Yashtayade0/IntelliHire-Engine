import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.js';
// Use store to handle API + state
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { AlertCircle } from 'lucide-react';

export const LoginForm = () => {
	const navigate = useNavigate();
	const login = useAuthStore((state) => state.login);
	const isLoading = useAuthStore((state) => state.isLoading);
	const error = useAuthStore((state) => state.error);

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	const [errors, setErrors] = useState({});

	const validate = () => {
		const newErrors = {};
		if (!email) newErrors.email = 'Email is required';
		else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';

		if (!password) newErrors.password = 'Password is required';

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;

		try {
			await login({ email, password });
			navigate('/dashboard');
		} catch (err) {
			// Error will already be set in store; still log
			console.error('Login error', err);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{error && (
				<div className="bg-red-50 text-red-600 p-3 rounded-md text-sm flex items-center gap-2">
					<AlertCircle className="w-4 h-4" />
					<span>{error}</span>
				</div>
			)}

			<div className="space-y-4">
				<Input
					label="Email address"
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="Enter your email"
					error={errors.email}
					disabled={isLoading}
				/>

				<div>
					<Input
						label="Password"
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						placeholder="Enter your password"
						error={errors.password}
						disabled={isLoading}
					/>
					<div className="flex items-center justify-between mt-2">
						<div className="flex items-center">
							<input
								id="remember-me"
								name="remember-me"
								type="checkbox"
								className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
							/>
							<label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
								Remember me
							</label>
						</div>
						<div className="text-sm">
							<a href="#" className="font-medium text-blue-600 hover:text-blue-500">
								Forgot password?
							</a>
						</div>
					</div>
				</div>
			</div>

			<Button type="submit" className="w-full" isLoading={isLoading}>
				Sign in
			</Button>

			<div className="text-center text-sm text-gray-600">
				Don't have an account?{' '}
				<Link to="/auth/signup" className="font-medium text-blue-600 hover:text-blue-500">
					Sign up
				</Link>
			</div>
		</form>
	);
};
