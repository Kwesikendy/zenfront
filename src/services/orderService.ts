import api from './api';
import { ENDPOINTS } from './config';
import { Order, OrderItem } from '../types';

export const orderService = {
    create: async (
        restaurantId: string,
        items: OrderItem[],
        paymentMethod: 'CASH' | 'MOMO' | 'CARD',
        phoneNumber?: string,
        deliveryLocation?: { address: string; lat: number; lng: number }
    ) => {
        const response = await api.post<{ order: Order; paymentUrl?: string }>(
            ENDPOINTS.ORDERS,
            {
                restaurantId,
                items,
                paymentMethod,
                phoneNumber,
                deliveryLocation
            }
        );
        return response.data;
    },

    getMyOrders: async () => {
        const response = await api.get<Order[]>(ENDPOINTS.MY_ORDERS);
        return response.data;
    },

    getRestaurantOrders: async (restaurantId: string) => {
        const response = await api.get<Order[]>(
            ENDPOINTS.RESTAURANT_ORDERS(restaurantId)
        );
        return response.data;
    },

    updateStatus: async (
        orderId: string,
        status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'
    ) => {
        const response = await api.patch<Order>(ENDPOINTS.ORDER_STATUS(orderId), {
            status,
        });
        return response.data;
    },

    verifyPayment: async (orderId: string) => {
        const response = await api.post<{ success: boolean; order: Order }>(
            ENDPOINTS.VERIFY_ORDER(orderId)
        );
        return response.data;
    },
};
