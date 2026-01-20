// Local development backend
export const API_URL = 'http://10.87.5.213:3000';

export const ENDPOINTS = {
    // Auth
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',

    // Restaurants
    RESTAURANTS: '/restaurants',
    RESTAURANT_BY_ID: (id: string) => `/restaurants/${id}`,

    // Menus
    MENUS: '/menus',
    MENU_ITEMS: '/menus/items',
    MENUS_BY_RESTAURANT: (restaurantId: string) => `/menus/${restaurantId}`,

    // Orders
    ORDERS: '/orders',
    MY_ORDERS: '/orders/me',
    RESTAURANT_ORDERS: (restaurantId: string) => `/orders/restaurant/${restaurantId}`,
    ORDER_STATUS: (orderId: string) => `/orders/${orderId}/status`,
    VERIFY_ORDER: (orderId: string) => `/orders/${orderId}/verify`,

    // Reviews
    ADD_REVIEW: (menuItemId: string) => `/reviews/${menuItemId}`,
    GET_REVIEWS: (menuItemId: string) => `/reviews/${menuItemId}`,

    // Reports
    SALES_REPORT: '/reports/sales',
    DASHBOARD_STATS: '/reports/dashboard',
};
