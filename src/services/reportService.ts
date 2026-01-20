import api from './api';
import { ENDPOINTS } from './config';

export interface DashboardStats {
    totalRevenue: number;
    totalOrders: number;
    todaysRevenue: number;
    todaysOrders: number;
    statusBreakdown: { status: string; count: number }[];
}

export const reportService = {
    getDashboardStats: async () => {
        const response = await api.get<DashboardStats>(ENDPOINTS.DASHBOARD_STATS);
        return response.data;
    },
};
