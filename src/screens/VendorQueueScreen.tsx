import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Alert,
    Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { orderService } from '../services/orderService';
import { restaurantService } from '../services/restaurantService';
import socketService from '../services/socketService';
import { Order } from '../types';
import ScaleButton from '../components/ScaleButton'; // Reusing our squishy button!

export default function VendorQueueScreen({ navigation }: any) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [currentRestaurantId, setCurrentRestaurantId] = useState<string | null>(null);

    const fetchQueue = useCallback(async () => {
        try {
            console.log('VendorQueue: Starting fetch...');
            // 1. Get Owner's Restaurant (Assuming single vendor for now for simplicity)
            // In a real multi-restaurant app, we'd have a selector.
            const restaurants = await restaurantService.getMyRestaurants();
            console.log('VendorQueue: Found restaurants:', restaurants.length);

            if (restaurants.length === 0) {
                console.log('VendorQueue: No restaurants found for this owner.');
                setLoading(false);
                setOrders([]);
                return;
            }
            const restaurantId = restaurants[0].id; // Grab the first one
            console.log('VendorQueue: Fetching for Restaurant ID:', restaurantId);
            setCurrentRestaurantId(restaurantId);

            // 2. Fetch Active Orders (Pending/Preparing)
            const allOrders = await orderService.getRestaurantOrders(restaurantId);
            console.log('VendorQueue: Total Orders Fetched:', allOrders.length);

            // Filter for active queue items
            console.log('VendorQueue: Fetched Statuses:', allOrders.map(o => o.status));
            const queueOrders = (allOrders || []).filter(o =>
                ['PENDING', 'CONFIRMED', 'PREPARING'].includes(o.status)
            ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()); // Oldest first

            console.log('VendorQueue: Queue Orders after filter:', queueOrders.length);
            setOrders(queueOrders);
        } catch (error) {
            console.error('Queue fetch error:', error);
            Alert.alert('Error', 'Could not load queue');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchQueue();
        // Auto-refresh every 30 seconds to simulate real-time
        const interval = setInterval(fetchQueue, 30000);
        return () => clearInterval(interval);
    }, [fetchQueue]);

    // Socket Integration for Real-Time Updates
    useEffect(() => {
        if (!currentRestaurantId) return;

        // Connect and Join Room
        socketService.connect(); // Ensure connected
        socketService.joinRestaurant(currentRestaurantId);

        // Listen for New Orders
        socketService.onNewOrder((newOrder) => {
            console.log('⚡ Socket: New Order Received:', newOrder.ticketCode);
            setOrders(prev => {
                // Prevent duplicates
                if (prev.some(o => o.id === newOrder.id)) return prev;
                // Add to list and sort (simpler to just add to end if we want oldest first, 
                // but usually we want to preserve sort order. 
                // Since this list is "Oldest First" (queue), new orders go to the BOTTOM.
                return [...prev, newOrder];
            });
            Vibration.vibrate();
        });

        return () => {
            socketService.off('NEW_ORDER');
        };
    }, [currentRestaurantId]);

    const handleMarkReady = async (orderId: string, ticketCode: string) => {
        try {
            // Optimistic update
            setOrders(prev => prev.filter(o => o.id !== orderId));

            await orderService.updateStatus(orderId, 'READY');
            Alert.alert('Ticket Ready!', `Order #${ticketCode} is now ready for pickup.`);

            // Refresh to ensure sync
            fetchQueue();
        } catch (error) {
            Alert.alert('Error', 'Failed to update order');
            fetchQueue(); // Revert on error
        }
    };

    const renderTicket = ({ item, index }: { item: Order; index: number }) => {
        const timeElapsed = Math.floor((new Date().getTime() - new Date(item.createdAt).getTime()) / 60000); // Minutes

        return (
            <Animatable.View
                animation="fadeInRight"
                delay={index * 100}
                style={styles.ticketContainer}
            >
                <View style={styles.ticketHeader}>
                    <View style={styles.ticketBadge}>
                        <Text style={styles.ticketLabel}>TICKET</Text>
                        <Text style={styles.ticketCode}>{item.ticketCode || '---'}</Text>
                    </View>
                    <View style={styles.timerContainer}>
                        <Ionicons name="time-outline" size={18} color={timeElapsed > 15 ? '#ff4444' : '#666'} />
                        <Text style={[styles.timerText, timeElapsed > 15 && styles.lateTimer]}>
                            {timeElapsed} min
                        </Text>
                    </View>
                </View>

                <View style={styles.itemList}>
                    {item.items?.map((orderItem, i) => (
                        <Text key={i} style={styles.orderItemText}>
                            {orderItem.qty}x {orderItem.menuItem?.name || 'Item'}
                            {orderItem.selectedOptions && orderItem.selectedOptions.length > 0 &&
                                <Text style={styles.optionsText}> ({orderItem.selectedOptions.map(o => o.name).join(', ')})</Text>
                            }
                        </Text>
                    ))}
                </View>

                <View style={styles.actionRow}>
                    <View style={styles.customerInfo}>
                        <Ionicons name="person-circle-outline" size={20} color="#888" />
                        <Text style={styles.customerName}>{item.customerName || 'Customer'}</Text>
                    </View>
                    <ScaleButton
                        style={styles.readyButton}
                        onPress={() => handleMarkReady(item.id, item.ticketCode || '')}
                    >
                        <Text style={styles.readyButtonText}>READY 🔔</Text>
                    </ScaleButton>
                </View>
            </Animatable.View>
        );
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
                <Text style={styles.loadingText}>Loading Queue...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#1a1a1a', '#333']}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <Text style={styles.headerTitle}>Live Queue 👨‍🍳</Text>
                    <View style={styles.liveBadge}>
                        <View style={styles.dot} />
                        <Text style={styles.liveText}>LIVE</Text>
                    </View>
                </View>
                <Text style={styles.subtitle}>
                    {orders.length} orders waiting
                </Text>
            </LinearGradient>

            <FlatList
                data={orders}
                renderItem={renderTicket}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchQueue(); }} tintColor="#fff" />
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="chef-hat" size={64} color="#ccc" />
                        <Text style={styles.emptyText}>All caught up!</Text>
                        <Text style={styles.emptySubtext}>Waiting for new hungry customers...</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f2f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
    },
    loadingText: {
        color: '#fff',
        marginTop: 10,
    },
    header: {
        padding: 20,
        paddingTop: 50,
        paddingBottom: 25,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    subtitle: {
        color: '#aaa',
        fontSize: 14,
        marginTop: 5,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 68, 68, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#ff4444',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#ff4444',
        marginRight: 6,
    },
    liveText: {
        color: '#ff4444',
        fontWeight: 'bold',
        fontSize: 12,
    },
    listContent: {
        padding: 16,
    },
    ticketContainer: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        padding: 16,
        borderLeftWidth: 6,
        borderLeftColor: '#FF6B35',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        paddingBottom: 12,
    },
    ticketBadge: {
        backgroundColor: '#f8f9fa',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#eee',
    },
    ticketLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#666',
        letterSpacing: 1,
    },
    ticketCode: {
        fontSize: 24,
        fontWeight: '900',
        color: '#1a1a1a',
    },
    timerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        padding: 6,
        borderRadius: 8,
    },
    timerText: {
        fontSize: 13,
        color: '#666',
        fontWeight: '600',
        marginLeft: 4,
    },
    lateTimer: {
        color: '#ff4444',
    },
    itemList: {
        marginBottom: 16,
    },
    orderItemText: {
        fontSize: 17,
        color: '#333',
        marginBottom: 6,
        fontWeight: '500',
    },
    optionsText: {
        color: '#666',
        fontSize: 14,
        fontStyle: 'italic',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    customerInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    customerName: {
        marginLeft: 6,
        color: '#888',
        fontSize: 14,
    },
    readyButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: "#4CAF50",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    readyButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#999',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#bbb',
        marginTop: 8,
    },
});
