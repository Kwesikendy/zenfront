import api from './api';
import { ENDPOINTS } from './config';

export interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    todaysRevenue: number;
    todaysOrders: number;
    statusBreakdown: { status: string; count: number }[];

    // New Fields for Enhanced Analytics
    balanceDue: number;
    totalEarnings: number;
    totalPaidOut: number;
    topItems: { id: string; name: string; qty: number; revenue: number }[];
    recentCustomers: { id: string; name: string; email?: string; lastOrderDate: string }[];
}

export const reportService = {
    getDashboardStats: async () => {
        const response = await api.get<DashboardStats>(ENDPOINTS.DASHBOARD_STATS);
        return response.data;
    },
};
