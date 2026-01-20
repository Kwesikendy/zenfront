import { useState, useEffect, useCallback } from 'react';
import { Vibration } from 'react-native';
import socketService from '../services/socketService';
import { useAuth } from '../contexts/AuthContext';

interface Notification {
    title: string;
    message: string;
    icon: string;
    type: 'success' | 'info' | 'warning' | 'error';
    onAction?: () => void;
    actionText?: string;
}

export const useOrderNotifications = (navigation?: any) => {
    const { user } = useAuth();
    const [notification, setNotification] = useState<Notification | null>(null);

    const playNotificationSound = async () => {
        try {
            // Use vibration since expo-av requires a rebuild
            Vibration.vibrate([0, 400, 100, 400]);
        } catch (error) {
            console.log('Error vibrating:', error);
        }
    };

    const showNotification = useCallback((notif: Notification) => {
        setNotification(notif);
    }, []);

    const closeNotification = useCallback(() => {
        setNotification(null);
    }, []);

    useEffect(() => {
        if (!user) return;

        // Connect to socket
        socketService.connect();
        socketService.joinUser(user.id);

        // Listen for order status updates
        socketService.onOrderStatusUpdate((order: any) => {
            console.log('Order status update received:', order);

            switch (order.status) {
                case 'READY':
                    playNotificationSound();
                    showNotification({
                        title: '🎉 Order Ready!',
                        message: `Your order #${order.ticketCode} is ready for pickup!`,
                        icon: '🎉',
                        type: 'success',
                        onAction: navigation ? () => navigation.navigate('Home', { screen: 'Orders' }) : undefined,
                        actionText: 'View Order',
                    });
                    break;

                case 'COMPLETED':
                    showNotification({
                        title: '✅ Order Completed',
                        message: `Order #${order.ticketCode} has been completed. Thank you!`,
                        icon: '✅',
                        type: 'success',
                    });
                    break;

                case 'CANCELLED':
                    showNotification({
                        title: '❌ Order Cancelled',
                        message: `Order #${order.ticketCode} has been cancelled.`,
                        icon: '❌',
                        type: 'error',
                    });
                    break;

                case 'PREPARING':
                    showNotification({
                        title: '👨‍🍳 Order Preparing',
                        message: `Your order #${order.ticketCode} is being prepared!`,
                        icon: '👨‍🍳',
                        type: 'info',
                    });
                    break;

                case 'CONFIRMED':
                    showNotification({
                        title: '✓ Order Confirmed',
                        message: `Order #${order.ticketCode} has been confirmed!`,
                        icon: '✓',
                        type: 'info',
                    });
                    break;
            }
        });

        return () => {
            socketService.off('ORDER_STATUS_UPDATE');
        };
    }, [user, navigation, showNotification]);

    return {
        notification,
        closeNotification,
    };
};
