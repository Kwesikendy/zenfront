import React, { useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    ActivityIndicator, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { deliveryService } from '../services/deliveryService';
import { Delivery, DeliveryStatus } from '../types';

const STATUS_COLORS: Record<DeliveryStatus, string> = {
    REQUESTED: '#FF9800',
    ACCEPTED: '#2196F3',
    ARRIVED_PICKUP: '#9C27B0',
    PICKED_UP: '#00BCD4',
    IN_TRANSIT: '#FF6B35',
    ARRIVED_DROPOFF: '#4CAF50',
    DELIVERED: '#4CAF50',
    COMPLETED: '#4CAF50',
    CANCELLED: '#F44336',
};

const STATUS_LABELS: Record<DeliveryStatus, string> = {
    REQUESTED: 'Finding Courier',
    ACCEPTED: 'Courier Assigned',
    ARRIVED_PICKUP: 'At Pickup',
    PICKED_UP: 'Picked Up',
    IN_TRANSIT: 'In Transit',
    ARRIVED_DROPOFF: 'At Dropoff',
    DELIVERED: 'Delivered',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
};

export default function DeliveryHistoryScreen({ navigation }: any) {
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDeliveries = useCallback(async () => {
        try {
            const data = await deliveryService.getMyDeliveries();
            setDeliveries(data);
        } catch (error) {
            console.error('Failed to fetch deliveries:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchDeliveries();
        }, [fetchDeliveries])
    );

    const renderItem = ({ item }: { item: Delivery }) => {
        const statusColor = STATUS_COLORS[item.status];
        const statusLabel = STATUS_LABELS[item.status];
        const isActive = !['COMPLETED', 'CANCELLED'].includes(item.status);

        return (
            <TouchableOpacity
                style={[styles.card, isActive && styles.cardActive]}
                onPress={() => navigation.navigate('DeliveryTracking', { deliveryId: item.id })}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.cardHeaderLeft}>
                        <Ionicons name="cube" size={20} color="#FF6B35" />
                        <Text style={styles.trackingCode}>{item.trackingCode}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                        <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
                    </View>
                </View>

                <Text style={styles.packageDesc} numberOfLines={1}>{item.packageDesc}</Text>

                <View style={styles.routeContainer}>
                    <View style={styles.routeRow}>
                        <Ionicons name="ellipse" size={8} color="#4CAF50" />
                        <Text style={styles.routeText} numberOfLines={1}>{item.pickupAddress}</Text>
                    </View>
                    <View style={styles.routeRow}>
                        <Ionicons name="ellipse" size={8} color="#F44336" />
                        <Text style={styles.routeText} numberOfLines={1}>{item.dropoffAddress}</Text>
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.price}>GHS {Number(item.price).toFixed(2)}</Text>
                    <Text style={styles.distance}>{item.distanceKm} km</Text>
                    <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>

                {item.courier && (
                    <View style={styles.courierRow}>
                        <Ionicons name="person-circle-outline" size={16} color="#666" />
                        <Text style={styles.courierName}>{item.courier.name}</Text>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#FF6B35" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={deliveries}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDeliveries(); }} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyTitle}>No deliveries yet</Text>
                        <Text style={styles.emptySubtitle}>Send your first package!</Text>
                        <TouchableOpacity
                            style={styles.sendBtn}
                            onPress={() => navigation.navigate('SendPackage')}
                        >
                            <Ionicons name="add" size={20} color="#fff" />
                            <Text style={styles.sendBtnText}>Send Package</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('SendPackage')}
                activeOpacity={0.8}
            >
                <Ionicons name="add" size={28} color="#fff" />
                <Text style={styles.fabText}>Send Package</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    list: { padding: 16, paddingBottom: 24 },
    card: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16,
        marginBottom: 12, borderWidth: 1, borderColor: '#f0f0f0',
    },
    cardActive: { borderColor: '#FF6B35', borderWidth: 1.5 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    trackingCode: { fontSize: 14, fontWeight: '700', color: '#333', fontFamily: 'monospace' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { fontSize: 12, fontWeight: '700' },
    packageDesc: { fontSize: 14, color: '#555', marginBottom: 10 },
    routeContainer: { gap: 6, marginBottom: 10 },
    routeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    routeText: { fontSize: 13, color: '#666', flex: 1 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    price: { fontSize: 16, fontWeight: '700', color: '#FF6B35' },
    distance: { fontSize: 13, color: '#999' },
    date: { fontSize: 12, color: '#999' },
    courierRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
    courierName: { fontSize: 13, color: '#666' },
    emptyContainer: { alignItems: 'center', paddingTop: 80 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: '#999', marginTop: 12 },
    emptySubtitle: { fontSize: 14, color: '#bbb', marginTop: 4 },
    sendBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: '#FF6B35', paddingHorizontal: 20, paddingVertical: 12,
        borderRadius: 10, marginTop: 20,
    },
    sendBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    fab: {
        position: 'absolute',
        bottom: 24,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FF6B35',
        paddingVertical: 16,
        borderRadius: 14,
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
    },
    fabText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
