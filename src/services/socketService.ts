import { io, Socket } from 'socket.io-client';
import { API_URL } from '../services/config';

class SocketService {
    private socket: Socket | null = null;
    private isConnected: boolean = false;

    connect() {
        if (!this.socket) {
            this.socket = io(API_URL, {
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
            });

            this.socket.on('connect', () => {
                console.log('Socket connected:', this.socket?.id);
                this.isConnected = true;
            });

            this.socket.on('disconnect', () => {
                console.log('Socket disconnected');
                this.isConnected = false;
            });
        } else if (!this.socket.connected) {
            this.socket.connect();
        }
    }

    disconnect() {
        if (this.socket && this.isConnected) {
            this.socket.disconnect();
            this.isConnected = false;
        }
    }

    joinRestaurant(restaurantId: string) {
        if (this.socket) {
            this.socket.emit('joinRestaurant', restaurantId);
        }
    }

    joinUser(userId: string) {
        if (this.socket) {
            this.socket.emit('joinUser', userId);
        }
    }

    onNewOrder(callback: (order: any) => void) {
        if (this.socket) {
            this.socket.on('NEW_ORDER', callback);
        }
    }

    onOrderStatusUpdate(callback: (order: any) => void) {
        if (this.socket) {
            this.socket.on('ORDER_STATUS_UPDATE', callback);
        }
    }

    joinDelivery(deliveryId: string) {
        if (this.socket) {
            this.socket.emit('joinDelivery', deliveryId);
        }
    }

    onDeliveryStatusUpdate(callback: (delivery: any) => void) {
        if (this.socket) {
            this.socket.on('DELIVERY_STATUS_UPDATE', callback);
        }
    }

    onCourierLocation(callback: (location: { lat: number; lng: number; timestamp: string }) => void) {
        if (this.socket) {
            this.socket.on('COURIER_LOCATION', callback);
        }
    }

    off(event: string) {
        if (this.socket) {
            this.socket.off(event);
        }
    }
}

export default new SocketService();
