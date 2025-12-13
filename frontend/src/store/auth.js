import { create } from 'zustand';
import { AuthService } from '../services/AuthService.js';

export const useAuthStore = create((set) => ({
	user: null,
	token: localStorage.getItem('token'),
	isAuthenticated: !!localStorage.getItem('token'),
	isLoading: false,
	error: null,

	login: async (credentials) => {
		set({ isLoading: true, error: null });
		try {
			const response = await AuthService.login(credentials);
			localStorage.setItem('token', response.token);
			set({
				user: response.user,
				token: response.token,
				isAuthenticated: true,
				isLoading: false,
			});
		} catch (error) {
			set({
				error: error?.response?.data?.message || 'Login failed',
				isLoading: false,
			});
			throw error;
		}
	},

	register: async (credentials) => {
		set({ isLoading: true, error: null });
		try {
			const response = await AuthService.register(credentials);
			localStorage.setItem('token', response.token);
			set({
				user: response.user,
				token: response.token,
				isAuthenticated: true,
				isLoading: false,
			});
		} catch (error) {
			set({
				error: error?.response?.data?.message || 'Registration failed',
				isLoading: false,
			});
			throw error;
		}
	},

	logout: () => {
		localStorage.removeItem('token');
		set({ user: null, token: null, isAuthenticated: false });
	},

	checkAuth: async () => {
		const token = localStorage.getItem('token');
		if (!token) {
			set({ isAuthenticated: false, user: null });
			return;
		}

		set({ isLoading: true });
		try {
			const user = await AuthService.getProfile();
			set({ user, isAuthenticated: true, isLoading: false });
		} catch (error) {
			localStorage.removeItem('token');
			set({ user: null, token: null, isAuthenticated: false, isLoading: false });
		}
	},
}));
