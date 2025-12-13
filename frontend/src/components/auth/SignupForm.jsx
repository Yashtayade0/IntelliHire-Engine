import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.js';
// Use store to handle API + state to avoid duplicates
// import { AuthService } from '../../services/AuthService.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { AlertCircle, Upload } from 'lucide-react';

export const SignupForm = () => {
	const navigate = useNavigate();
	// Avoid double-calling signup via store and service
	const register = useAuthStore((state) => state.register);
	const isLoading = useAuthStore((state) => state.isLoading);
	const error = useAuthStore((state) => state.error);

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [resume, setResume] = useState(null);

	const [errors, setErrors] = useState({});

	const validate = () => {
		const newErrors = {};
		if (!name.trim()) newErrors.name = 'Full name is required';
		if (!email) newErrors.email = 'Email is required';
		else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
		if (!password) newErrors.password = 'Password is required';
		else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
		if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
		
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleFileChange = (e) => {
		if (e.target.files && e.target.files[0]) {
			setResume(e.target.files[0]);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validate()) return;
		try {
			await register({ name, email, password });
			if (resume) {
				try {
					await AuthService.uploadResume(resume);
				} catch (e) {
					console.error('Resume upload failed', e);
				}
			}
			navigate('/dashboard');
		} catch (err) {
			// Surface backend error message (e.g., 409 user exists) to UI
			const msg = err?.response?.data?.message || 'Signup failed';
			setErrors((prev) => ({ ...prev, form: msg }));
			console.error('Signup error', err);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			{(error || errors.form) && (
				<div className="bg-red-50 text-red-600 p-3 rounded-md text-sm flex items-center gap-2">
					<AlertCircle className="w-4 h-4" />
					<span>{errors.form || error}</span>
				</div>
			)}
			<div className="space-y-4">
				<Input label="Full Name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" error={errors.name} disabled={isLoading} />
				<Input label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" error={errors.email} disabled={isLoading} />
				<Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" error={errors.password} disabled={isLoading} />
				<Input label="Confirm Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm your password" error={errors.confirmPassword} disabled={isLoading} />
				<div className="pt-2">
					<label className="block text-sm font-medium text-gray-700 mb-1">Resume (Optional)</label>
					<div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-blue-400 transition-colors">
						<div className="space-y-1 text-center">
							<Upload className="mx-auto h-8 w-8 text-gray-400" />
							<div className="flex text-sm text-gray-600">
								<label htmlFor="resume-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
									<span>Upload a file</span>
									<input id="resume-upload" name="resume-upload" type="file" className="sr-only" accept=".pdf,.docx,.doc" onChange={handleFileChange} />
								</label>
								<p className="pl-1">or drag and drop</p>
							</div>
							<p className="text-xs text-gray-500">PDF, DOCX up to 10MB</p>
							{resume && (<p className="text-sm text-green-600 font-medium">Selected: {resume.name}</p>)}
						</div>
					</div>
				</div>
			</div>
			<Button type="submit" className="w-full" isLoading={isLoading}>Create Account</Button>
			<div className="text-center text-sm text-gray-600">Already have an account?{' '}<Link to="/auth/login" className="font-medium text-blue-600 hover:text-blue-500">Sign in</Link></div>
		</form>
	);
};
