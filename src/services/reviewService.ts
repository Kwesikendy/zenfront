import api from './api';
import { ENDPOINTS } from './config';
import { Review } from '../types';

export const reviewService = {
    add: async (
        menuItemId: string,
        rating: number,
        userName: string,
        comment?: string
    ) => {
        const response = await api.post<Review>(
            ENDPOINTS.ADD_REVIEW(menuItemId),
            {
                rating,
                userName,
                comment,
            }
        );
        return response.data;
    },

    getByMenuItem: async (menuItemId: string) => {
        const response = await api.get<Review[]>(
            ENDPOINTS.GET_REVIEWS(menuItemId)
        );
        return response.data;
    },
};
