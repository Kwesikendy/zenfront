import api from './api';
import { ENDPOINTS } from './config';
import { AuthResponse } from '../types';

export const authService = {
    register: async (email: string, password: string, name: string, role: 'USER' | 'OWNER' | 'COURIER' = 'USER') => {
        const response = await api.post<AuthResponse>(ENDPOINTS.REGISTER, {
            email,
            password,
            name,
            role,
        });
        return response.data;
    },

    login: async (email: string, password: string) => {
        const response = await api.post<AuthResponse>(ENDPOINTS.LOGIN, {
            email,
            password,
        });
        return response.data;
    },

    firebaseLogin: async (idToken: string, name?: string, role?: string) => {
        const response = await api.post<AuthResponse>(ENDPOINTS.FIREBASE_LOGIN, { idToken, name, role });
        return response.data;
    },

    refresh: async (refreshToken: string) => {
        const response = await api.post<{ accessToken: string }>(ENDPOINTS.REFRESH, {
            token: refreshToken,
        });
        return response.data;
    },

    forgotPassword: async (email: string) => {
        const response = await api.post<{ message: string }>(ENDPOINTS.FORGOT_PASSWORD, { email });
        return response.data;
    },

    resetPassword: async (token: string, newPassword: string) => {
        const response = await api.post<{ message: string }>(ENDPOINTS.RESET_PASSWORD, {
            token,
            newPassword,
        });
        return response.data;
    },
};
