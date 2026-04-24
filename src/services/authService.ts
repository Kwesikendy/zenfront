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

    refresh: async (refreshToken: string) => {
        const response = await api.post<{ accessToken: string }>(ENDPOINTS.REFRESH, {
            token: refreshToken,
        });
        return response.data;
    },
};
