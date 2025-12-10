export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
    refresh_token?: string;
}

export interface LoginCredentials {
    email: string;
    password: string;
    rememberMe?: boolean;
}

export interface SignupCredentials {
    name: string;
    email: string;
    password: string;
    resume?: File;
}
