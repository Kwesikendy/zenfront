import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

let _logoutCallback: (() => void) | null = null;
export const setLogoutCallback = (cb: () => void) => { _logoutCallback = cb; };

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;


        if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = await AsyncStorage.getItem('refreshToken');
                if (refreshToken) {
                    const response = await axios.post(`${API_URL}/auth/refresh`, {
                        token: refreshToken,
                    });

                    const { accessToken } = response.data;
                    await AsyncStorage.setItem('accessToken', accessToken);

                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed, clear tokens and logout
                await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
                if (_logoutCallback) _logoutCallback();
                return Promise.reject(refreshError);
            }
        }

        if (error.response) {
            console.error('❌ API Error:', error.response.status, error.response.data);
        } else if (error.request) {
            console.error('❌ API Network Error (No Response):', error.message);
        } else {
            console.error('❌ API Setup Error:', error.message);
        }
        return Promise.reject(error);
    }
);

export default api;
