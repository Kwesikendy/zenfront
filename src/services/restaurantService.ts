import api from './api';
import { ENDPOINTS } from './config';
import { Restaurant, Menu, MenuItem } from '../types';

export const restaurantService = {
    getAll: async () => {
        const response = await api.get<Restaurant[]>('/restaurants/all');
        return response.data;
    },

    getById: async (id: string) => {
        const response = await api.get<Restaurant>(ENDPOINTS.RESTAURANT_BY_ID(id));
        return response.data;
    },

    create: async (name: string, address: string, phone?: string) => {
        const response = await api.post<Restaurant>(ENDPOINTS.RESTAURANTS, {
            name,
            address,
            phone,
        });
        return response.data;
    },

    getMyRestaurants: async () => {
        const response = await api.get<Restaurant[]>(ENDPOINTS.RESTAURANTS);
        return response.data;
    },


};

export const menuService = {
    getByRestaurant: async (restaurantId: string) => {
        const response = await api.get<Menu[]>(ENDPOINTS.MENUS_BY_RESTAURANT(restaurantId));
        return response.data;
    },

    createMenu: async (restaurantId: string, title: string) => {
        const response = await api.post<Menu>(ENDPOINTS.MENUS, {
            restaurantId,
            title,
        });
        return response.data;
    },

    addMenuItem: async (formData: FormData) => {
        const response = await api.post<MenuItem>(ENDPOINTS.MENU_ITEMS, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};
