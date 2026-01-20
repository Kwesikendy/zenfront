import { io, Socket } from 'socket.io-client';
import { API_URL } from '../services/config';

class SocketService {
    private socket: Socket | null = null;

    connect() {
        if (!this.socket) {
            this.socket = io(API_URL);

            this.socket.on('connect', () => {
                console.log('Socket connected:', this.socket?.id);
            });

            this.socket.on('disconnect', () => {
                console.log('Socket disconnected');
            });
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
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

    off(event: string) {
        if (this.socket) {
            this.socket.off(event);
        }
    }
}

export default new SocketService();
