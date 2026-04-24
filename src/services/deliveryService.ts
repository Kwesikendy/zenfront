import api from './api';
import { ENDPOINTS } from './config';
import { Delivery, PriceEstimate } from '../types';

export const deliveryService = {
    getPriceEstimate: async (
        pickupLat: number, pickupLng: number,
        dropoffLat: number, dropoffLng: number
    ): Promise<PriceEstimate> => {
        const { data } = await api.get(ENDPOINTS.DELIVERY_PRICE_ESTIMATE, {
            params: { pickupLat, pickupLng, dropoffLat, dropoffLng },
        });
        return data;
    },

    createDelivery: async (deliveryData: {
        packageDesc: string;
        pickupAddress: string;
        pickupLat: number;
        pickupLng: number;
        pickupPhone: string;
        dropoffAddress: string;
        dropoffLat: number;
        dropoffLng: number;
        receiverName: string;
        receiverPhone: string;
        paymentMethod?: 'CASH' | 'MOMO';
        scheduledAt?: string;
    }): Promise<Delivery> => {
        const { data } = await api.post(ENDPOINTS.DELIVERIES, deliveryData);
        return data;
    },

    getMyDeliveries: async (): Promise<Delivery[]> => {
        const { data } = await api.get(ENDPOINTS.MY_DELIVERIES);
        return data;
    },

    getDelivery: async (id: string): Promise<Delivery> => {
        const { data } = await api.get(ENDPOINTS.DELIVERY_BY_ID(id));
        return data;
    },

    trackByCode: async (trackingCode: string): Promise<Delivery> => {
        const { data } = await api.get(ENDPOINTS.TRACK_DELIVERY(trackingCode));
        return data;
    },

    cancelDelivery: async (id: string, reason?: string): Promise<Delivery> => {
        const { data } = await api.patch(ENDPOINTS.DELIVERY_STATUS(id), {
            status: 'CANCELLED',
            cancelReason: reason,
        });
        return data;
    },

    rateDelivery: async (id: string, rating: number, comment?: string): Promise<Delivery> => {
        const { data } = await api.post(ENDPOINTS.RATE_DELIVERY(id), { rating, comment });
        return data;
    },
};
