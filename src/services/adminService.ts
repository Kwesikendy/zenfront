
import api from './api';
import { ENDPOINTS } from './config';

export interface SystemStats {
    revenue: {
        total: number;
        paystack: number;
        cash: number;
    };
    counts: {
        users: number;
        owners: number;
        restaurants: number;
        orders: number;
        pendingOrders: number;
    };
}

export const adminService = {
    getSystemStats: async (): Promise<SystemStats> => {
        const response = await api.get(ENDPOINTS.ADMIN_STATS);
        return response.data;
    },
    getUsers: async () => {
        const response = await api.get(ENDPOINTS.ADMIN_USERS);
        return response.data;
    },
    toggleBan: async (userId: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_BAN_USER(userId));
        return response.data;
    },
    getFinanceOverview: async () => {
        const response = await api.get(ENDPOINTS.ADMIN_FINANCE_OVERVIEW);
        return response.data;
    },
    getTransactions: async (params?: { page?: number; limit?: number; type?: string; status?: string; method?: string }) => {
        const response = await api.get(ENDPOINTS.ADMIN_TRANSACTIONS, { params });
        return response.data;
    },
    getVendors: async (params?: { page?: number; limit?: number; status?: string }) => {
        const response = await api.get(ENDPOINTS.ADMIN_VENDORS, { params });
        return response.data;
    },
    suspendVendor: async (vendorId: string, reason: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_SUSPEND_VENDOR(vendorId), { reason });
        return response.data;
    },
    activateVendor: async (vendorId: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_ACTIVATE_VENDOR(vendorId));
        return response.data;
    }
};
