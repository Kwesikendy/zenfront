// Cloud backend
export const API_URL = 'https://zen-ful3.onrender.com';

// Local development backend (uncomment for local testing)
// export const API_URL = 'http://10.152.243.36:3000';

export const ENDPOINTS = {
    // Auth
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    FIREBASE_LOGIN: '/auth/firebase-login',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',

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

    // Admin
    ADMIN_STATS: '/admin/stats',
    ADMIN_USERS: '/admin/users',
    ADMIN_BAN_USER: (id: string) => `/admin/users/${id}/ban`,
    ADMIN_FINANCE_OVERVIEW: '/admin/finance/overview',
    ADMIN_TRANSACTIONS: '/admin/transactions',
    ADMIN_VENDORS: '/admin/vendors',
    ADMIN_SUSPEND_VENDOR: (id: string) => `/admin/vendors/${id}/suspend`,
    ADMIN_ACTIVATE_VENDOR: (id: string) => `/admin/vendors/${id}/activate`,
    ADMIN_PENDING_RESTAURANTS: '/admin/restaurants/pending',
    ADMIN_VERIFY_RESTAURANT: (id: string) => `/admin/restaurants/${id}/verify`,
    ADMIN_REJECT_RESTAURANT: (id: string) => `/admin/restaurants/${id}/reject`,
    ADMIN_TOGGLE_VISIBILITY: (id: string) => `/admin/restaurants/${id}/visibility`,

    // Deliveries
    DELIVERY_PRICE_ESTIMATE: '/deliveries/price-estimate',
    DELIVERIES: '/deliveries',
    MY_DELIVERIES: '/deliveries/my',
    DELIVERY_BY_ID: (id: string) => `/deliveries/${id}`,
    ACCEPT_DELIVERY: (id: string) => `/deliveries/${id}/accept`,
    DELIVERY_STATUS: (id: string) => `/deliveries/${id}/status`,
    TRACK_DELIVERY: (code: string) => `/deliveries/track/${code}`,
    RATE_DELIVERY: (id: string) => `/deliveries/${id}/rate`,

    // Couriers
    COURIER_REGISTER: '/couriers/register',
    COURIER_PROFILE: '/couriers/profile',
    COURIER_ONLINE: '/couriers/online',
    COURIER_LOCATION: '/couriers/location',
    COURIER_AVAILABLE_DELIVERIES: '/couriers/available-deliveries',
    COURIER_MY_DELIVERIES: '/couriers/my-deliveries',
    COURIER_EARNINGS: '/couriers/earnings',
};
