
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

export interface Transaction {
    id: string;
    amount: number;
    type: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED';
    reference: string;
    createdAt: string;
}

export interface Vendor {
    id: string;
    storeName: string;
    name: string;
    totalSales: number;
    pendingPayout: number;
    isSuspended: boolean;
}


export interface Restaurant {
    id: string;
    name: string;
    address: string;
    phone: string;
    createdAt: string;
    owner: {
        name: string;
        email: string;
    };
    isVerified: boolean;
    isVisible: boolean;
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
    getTransactions: async (page = 1, limit = 20, options?: { search?: string, type?: string, status?: string }): Promise<{ transactions: Transaction[], total: number, page: number, pages: number }> => {
        const response = await api.get(ENDPOINTS.ADMIN_TRANSACTIONS, {
            params: { page, limit, ...options }
        });
        return response.data;
    },
    getVendors: async (page = 1, limit = 20, options?: { search?: string, status?: string }): Promise<{ vendors: Vendor[], total: number, page: number, pages: number }> => {
        const response = await api.get(ENDPOINTS.ADMIN_VENDORS, {
            params: { page, limit, ...options }
        });
        return response.data;
    },
    suspendVendor: async (vendorId: string, reason?: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_SUSPEND_VENDOR(vendorId), { reason });
        return response.data;
    },
    activateVendor: async (vendorId: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_ACTIVATE_VENDOR(vendorId));
        return response.data;
    },
    // Phase 2: Content Management
    getPendingRestaurants: async (): Promise<Restaurant[]> => {
        const response = await api.get(ENDPOINTS.ADMIN_PENDING_RESTAURANTS);
        return response.data;
    },
    verifyRestaurant: async (id: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_VERIFY_RESTAURANT(id));
        return response.data;
    },
    rejectRestaurant: async (id: string, reason: string) => {
        const response = await api.post(ENDPOINTS.ADMIN_REJECT_RESTAURANT(id), { reason });
        return response.data;
    },
    toggleRestaurantVisibility: async (id: string, isVisible: boolean) => {
        const response = await api.patch(ENDPOINTS.ADMIN_TOGGLE_VISIBILITY(id), { isVisible });
        return response.data;
    },
    // Phase 3: Financials
    settlePayout: async (vendorId: string, amount: number, reference: string) => {
        const response = await api.post(`/admin/vendors/${vendorId}/payout`, { amount, reference });
        return response.data;
    }
};
