import api from './api';
import { ENDPOINTS } from './config';

export const courierService = {
    register: async (vehicleType: string, vehiclePlate: string, phoneNumber: string) => {
        const response = await api.post(ENDPOINTS.COURIER_REGISTER, {
            vehicleType, vehiclePlate, phoneNumber,
        });
        return response.data;
    },

    getProfile: async () => {
        const response = await api.get(ENDPOINTS.COURIER_PROFILE);
        return response.data;
    },

    toggleOnline: async () => {
        const response = await api.patch(ENDPOINTS.COURIER_TOGGLE_ONLINE);
        return response.data;
    },

    updateLocation: async (lat: number, lng: number) => {
        const response = await api.patch(ENDPOINTS.COURIER_UPDATE_LOCATION, { lat, lng });
        return response.data;
    },

    getAvailableDeliveries: async () => {
        const response = await api.get(ENDPOINTS.COURIER_AVAILABLE);
        return response.data;
    },

    getMyDeliveries: async () => {
        const response = await api.get(ENDPOINTS.COURIER_MY_DELIVERIES);
        return response.data;
    },

    getEarnings: async () => {
        const response = await api.get(ENDPOINTS.COURIER_EARNINGS);
        return response.data;
    },

    acceptDelivery: async (deliveryId: string) => {
        const response = await api.patch(ENDPOINTS.DELIVERY_ACCEPT(deliveryId));
        return response.data;
    },

    updateDeliveryStatus: async (deliveryId: string, status: string) => {
        const response = await api.patch(ENDPOINTS.DELIVERY_STATUS(deliveryId), { status });
        return response.data;
    },
};
