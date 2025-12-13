import axios from 'axios';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = false;

const mockUser = {
	id: 'user_123',
	name: 'Jane Doe',
	email: 'jane@example.com',
	avatar: 'https://ui-avatars.com/api/?name=Jane+Doe',
};

const mockAuthResponse = {
	user: mockUser,
	token: 'mock-jwt-token-123456789',
	refresh_token: 'mock-refresh-token',
};

const api = axios.create({
	baseURL: API_URL,
	headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
	const token = localStorage.getItem('token');
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

export const AuthService = {
	login: async (credentials) => {
		// if (USE_MOCK) {
		// 	return new Promise((resolve) => {
		// 		setTimeout(() => {
		// 			resolve(mockAuthResponse);
		// 		}, 800);
		// 	});
		// }
		// Backend mounts router at /api/user -> login at /user/login
		const response = await api.post('/user/login', credentials, {
			// Ensure no stale token is sent during login
			headers: { Authorization: undefined },
		});
		const { token } = response.data;
		console.log("Auth Service Login Response:", response.data);
		console.log("Auth Service Login Token:", token);
		if (token) localStorage.setItem('token', token);
		return response.data;
	},

	register: async (credentials) => {
		if (USE_MOCK) {
			return new Promise((resolve) => {
				setTimeout(() => {
					resolve({
						...mockAuthResponse,
						user: { ...mockUser, name: credentials.name, email: credentials.email },
					});
				}, 800);
			});
		}
		// Backend router is mounted at /api/user
		const response = await api.post('/user/signup', {
			fullName: credentials.name,
			email: credentials.email,
			password: credentials.password,
		});
		const { token } = response.data;
		if (token) localStorage.setItem('token', token);
		return response.data;
	},

	getProfile: async () => {
		if (USE_MOCK) {
			return new Promise((resolve) => setTimeout(() => resolve(mockUser), 500));
		}
		const response = await api.get('/user/me');
		return response.data.userdata;
	},

	uploadResume: async (file) => {
		if (USE_MOCK) {
			return new Promise((resolve) => setTimeout(() => resolve({ path: 'mock/path', publicUrl: 'https://example.com/mock.pdf' }), 500));
		}
		const formData = new FormData();
		formData.append('resume', file);
		const response = await api.post('/user/upload-resume', formData, {
			headers: { 'Content-Type': 'multipart/form-data' },
		});
		return response.data;
	},

	logout: () => {
		localStorage.removeItem('token');
	},
};
