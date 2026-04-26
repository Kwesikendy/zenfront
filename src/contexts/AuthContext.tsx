import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, AuthResponse } from '../types';
import { authService } from '../services/authService';
import { setLogoutCallback } from '../services/api';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string, role?: 'USER' | 'OWNER' | 'COURIER') => Promise<void>;
    firebaseLogin: (idToken: string, name?: string, role?: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for stored user on mount
        loadUser();
        // Register logout callback for API interceptor
        setLogoutCallback(() => setUser(null));
    }, []);

    const loadUser = async () => {
        try {
            const userJson = await AsyncStorage.getItem('user');
            if (userJson) {
                setUser(JSON.parse(userJson));
            }
        } catch (error) {
            console.error('Failed to load user:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveAuthData = async (data: AuthResponse) => {
        await AsyncStorage.setItem('accessToken', data.accessToken);
        await AsyncStorage.setItem('refreshToken', data.refreshToken);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
    };

    const login = async (email: string, password: string) => {
        const data = await authService.login(email, password);
        await saveAuthData(data);
    };

    const register = async (email: string, password: string, name: string, role: 'USER' | 'OWNER' | 'COURIER' = 'USER') => {
        const data = await authService.register(email, password, name, role);
        await saveAuthData(data);
    };

    const firebaseLogin = async (idToken: string, name?: string, role?: string) => {
        const data = await authService.firebaseLogin(idToken, name, role);
        await saveAuthData(data);
    };

    const logout = async () => {
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, firebaseLogin, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
