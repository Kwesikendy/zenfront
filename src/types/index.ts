export interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'OWNER' | 'ADMIN';
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface Restaurant {
    id: string;
    name: string;
    address: string;
    phone?: string;
    ownerId: string;
    createdAt: string;
    isVerified?: boolean;
    isVisible?: boolean;
}

export interface Menu {
    id: string;
    title: string;
    restaurantId: string;
    items?: MenuItem[];
}

export interface MenuItemOption {
    id: string;
    name: string;
    price: number;
}

export interface MenuItem {
    id: string;
    menuId: string;
    name: string;
    description?: string;
    price: number;
    qty: number;
    imageUrl?: string;
    options?: MenuItemOption[];
    reviews?: Review[];
}

export interface CartItem {
    menuItem: MenuItem;
    quantity: number;
    selectedOptions: string[];
    restaurantId: string;
}

export interface OrderItem {
    menuItemId: string;
    qty: number;
    options?: string[];
}

export interface Order {
    id: string;
    userId?: string;
    customerName?: string;
    restaurantId: string;
    total: number;
    status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
    paymentMethod: 'CASH' | 'MOMO' | 'CARD';
    paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
    ticketCode?: string;
    items: Array<{
        id: string;
        menuItemId: string;
        qty: number;
        price: number;
        menuItem: MenuItem;
        selectedOptions?: Array<{ name: string; price: number }>;
    }>;
    createdAt: string;
}

export interface Review {
    id: string;
    menuItemId: string;
    userId?: string;
    userName: string;
    rating: number;
    comment?: string;
    createdAt: string;
}

export interface SalesReport {
    paymentMethod: string;
    totalOrders: number;
    totalRevenue: number;
}
