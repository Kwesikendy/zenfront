import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { orderService } from '../services/orderService';
import { useAuth } from '../contexts/AuthContext';
import { Order } from '../types';
import socketService from '../services/socketService';

export default function OrderHistoryScreen() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        loadOrders();

        // Connect to socket for real-time updates
        socketService.connect();
        if (user) {
            socketService.joinUser(user.id);
            socketService.onOrderStatusUpdate(handleOrderUpdate);
        }

        return () => {
            socketService.off('ORDER_STATUS_UPDATE');
        };
    }, [user]);

    const loadOrders = async () => {
        try {
            const data = await orderService.getMyOrders();
            setOrders(data);
        } catch (error) {
            console.error('Failed to load orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleOrderUpdate = (updatedOrder: Order) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.id === updatedOrder.id ? updatedOrder : order
            )
        );
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadOrders();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return '#FFA500';
            case 'PREPARING':
                return '#2196F3';
            case 'READY':
                return '#4CAF50';
            case 'COMPLETED':
                return '#4CAF50';
            case 'CANCELLED':
                return '#f44336';
            default:
                return '#999';
        }
    };

    const renderOrder = ({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <View style={styles.ticketContainer}>
                    <Text style={styles.ticketLabel}>TICKET</Text>
                    <Text style={styles.ticketCode}>{item.ticketCode || '---'}</Text>
                </View>
                <View style={styles.statusColumn}>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                    <Text style={styles.orderDate}>
                        {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                </View>
            </View>

            <View style={styles.orderItems}>
                {item.items?.map((orderItem) => (
                    <Text key={orderItem.id} style={styles.orderItemText}>
                        {orderItem.qty}x {orderItem.menuItem?.name || 'Item'}
                        {orderItem.selectedOptions && orderItem.selectedOptions.length > 0 && (
                            <Text style={styles.optionsText}> ({orderItem.selectedOptions.map((o: any) => o.name).join(', ')})</Text>
                        )}
                    </Text>
                ))}
            </View>

            <View style={styles.orderFooter}>
                <View style={styles.paymentInfo}>
                    <Ionicons name={item.paymentMethod === 'CASH' ? 'cash-outline' : 'card-outline'} size={16} color="#999" />
                    <Text style={styles.paymentMethod}> {item.paymentMethod}</Text>
                </View>
                <Text style={styles.orderTotal}>GH₵{Number(item.total).toFixed(2)}</Text>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderOrder}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No orders yet</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 15,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        paddingBottom: 12,
        marginBottom: 12,
    },
    ticketContainer: {
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#eee',
    },
    ticketLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#999',
        letterSpacing: 0.5,
    },
    ticketCode: {
        fontSize: 20,
        fontWeight: '900',
        color: '#1a1a1a',
    },
    statusColumn: {
        alignItems: 'flex-end',
    },
    orderDate: {
        fontSize: 11,
        color: '#999',
        marginTop: 6,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    orderItems: {
        marginBottom: 12,
    },
    orderItemText: {
        fontSize: 15,
        color: '#333',
        marginBottom: 6,
        fontWeight: '500',
    },
    optionsText: {
        fontSize: 13,
        color: '#666',
        fontStyle: 'italic',
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#f5f5f5',
    },
    paymentInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paymentMethod: {
        fontSize: 13,
        color: '#666',
        marginLeft: 6,
    },
    orderTotal: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
    },
});
