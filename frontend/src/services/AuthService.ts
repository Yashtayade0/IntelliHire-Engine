import axios from 'axios';
import type { AuthResponse, LoginCredentials, SignupCredentials, User } from '../types/auth';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
// Helper to toggle mock mode easily during dev
const USE_MOCK = true;

const mockUser: User = {
    id: 'user_123',
    name: 'Jane Doe',
    email: 'jane@example.com',
    avatar: 'https://ui-avatars.com/api/?name=Jane+Doe'
};

const mockAuthResponse: AuthResponse = {
    user: mockUser,
    token: 'mock-jwt-token-123456789',
    refresh_token: 'mock-refresh-token'
};

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const AuthService = {
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        if (USE_MOCK) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    // Simulate server response
                    if (credentials.email === 'fail@test.com') {
                        // throw new Error('Invalid credentials'); // In real code we'd reject
                    }
                    resolve(mockAuthResponse);
                }, 800);
            });
        }
        const response = await api.post<AuthResponse>('/auth/login', credentials);
        return response.data;
    },

    register: async (credentials: SignupCredentials): Promise<AuthResponse> => {
        if (USE_MOCK) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        ...mockAuthResponse,
                        user: { ...mockUser, name: credentials.name, email: credentials.email }
                    });
                }, 800);
            });
        }
        // Handle resume upload if present (requires multipart/form-data)
        if (credentials.resume) {
            const formData = new FormData();
            formData.append('name', credentials.name);
            formData.append('email', credentials.email);
            formData.append('password', credentials.password);
            formData.append('resume_upload', 'true'); // Flag to indicate upload
            // Note: The actual resume file handling would be here if backend supports it in same call
            // or a separate call. The spec says "optional resume upload during signup".
            // We'll treat it as a standard register for now.
        }

        const response = await api.post<AuthResponse>('/auth/register', {
            name: credentials.name,
            email: credentials.email,
            password: credentials.password,
            resume_upload: !!credentials.resume
        });
        return response.data;
    },

    getProfile: async (): Promise<User> => {
        if (USE_MOCK) {
            return new Promise((resolve) => {
                setTimeout(() => resolve(mockUser), 500);
            });
        }
        const response = await api.get<{ user: User }>('/auth/me'); // Adjust based on actual API
        return response.data.user; // Or response.data.user depending on backend
    },

    logout: () => {
        localStorage.removeItem('token');
    }
};
