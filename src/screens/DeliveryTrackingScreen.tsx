import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, ActivityIndicator, TouchableOpacity,
    Alert, ScrollView, RefreshControl, Platform, Dimensions, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { deliveryService } from '../services/deliveryService';
import socketService from '../services/socketService';
import { Delivery, DeliveryStatus } from '../types';
import { API_URL } from '../services/config';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STATUS_CONFIG: Record<DeliveryStatus, { label: string; icon: string; color: string }> = {
    REQUESTED: { label: 'Finding Courier', icon: 'search', color: '#FF9800' },
    ACCEPTED: { label: 'Courier Assigned', icon: 'person', color: '#2196F3' },
    ARRIVED_PICKUP: { label: 'Courier at Pickup', icon: 'location', color: '#9C27B0' },
    PICKED_UP: { label: 'Package Picked Up', icon: 'cube', color: '#00BCD4' },
    IN_TRANSIT: { label: 'In Transit', icon: 'bicycle', color: '#FF6B35' },
    ARRIVED_DROPOFF: { label: 'Arrived at Dropoff', icon: 'flag', color: '#4CAF50' },
    DELIVERED: { label: 'Delivered', icon: 'checkmark-circle', color: '#4CAF50' },
    COMPLETED: { label: 'Completed', icon: 'checkmark-done-circle', color: '#4CAF50' },
    CANCELLED: { label: 'Cancelled', icon: 'close-circle', color: '#F44336' },
};

const STATUS_ORDER: DeliveryStatus[] = [
    'REQUESTED', 'ACCEPTED', 'ARRIVED_PICKUP', 'PICKED_UP',
    'IN_TRANSIT', 'ARRIVED_DROPOFF', 'DELIVERED', 'COMPLETED',
];

export default function DeliveryTrackingScreen({ route, navigation }: any) {
    const { deliveryId } = route.params;
    const [delivery, setDelivery] = useState<Delivery | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [courierLocation, setCourierLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [showRating, setShowRating] = useState(false);
    const [rating, setRating] = useState(5);

    const fetchDelivery = useCallback(async () => {
        try {
            const data = await deliveryService.getDelivery(deliveryId);
            setDelivery(data);
        } catch (error: any) {
            Alert.alert('Error', 'Could not load delivery details');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [deliveryId]);

    useEffect(() => {
        fetchDelivery();

        // Join delivery room for live updates
        socketService.connect();
        const socket = (socketService as any).socket;
        if (socket) {
            socket.emit('joinDelivery', deliveryId);

            socket.on('DELIVERY_STATUS_UPDATE', (updated: Delivery) => {
                if (updated.id === deliveryId) {
                    setDelivery(updated);
                }
            });

            socket.on('COURIER_LOCATION', (loc: { lat: number; lng: number }) => {
                setCourierLocation(loc);
            });
        }

        return () => {
            socketService.off('DELIVERY_STATUS_UPDATE');
            socketService.off('COURIER_LOCATION');
        };
    }, [deliveryId, fetchDelivery]);

    const handleCancel = () => {
        Alert.alert('Cancel Delivery', 'Are you sure you want to cancel?', [
            { text: 'No' },
            {
                text: 'Yes, Cancel',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const updated = await deliveryService.cancelDelivery(deliveryId, 'Cancelled by sender');
                        setDelivery(updated);
                    } catch (error: any) {
                        Alert.alert('Error', error.response?.data?.error || 'Could not cancel');
                    }
                },
            },
        ]);
    };

    const handleRate = async () => {
        try {
            const updated = await deliveryService.rateDelivery(deliveryId, rating);
            setDelivery(updated);
            setShowRating(false);
            Alert.alert('Thanks!', 'Your rating has been submitted');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Could not submit rating');
        }
    };

    const handleShareTracking = async () => {
        if (!delivery?.trackingCode) return;
        const liveUrl = `${API_URL}/deliveries/track/${delivery.trackingCode}/live`;
        try {
            await Share.share({
                title: 'Track your Zenran delivery',
                message: `Track this delivery live: ${liveUrl}`,
                url: liveUrl,
            });
        } catch {
            Alert.alert('Error', 'Could not open share options');
        }
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#FF6B35" />
            </View>
        );
    }

    if (!delivery) {
        return (
            <View style={styles.centered}>
                <Text style={styles.errorText}>Delivery not found</Text>
            </View>
        );
    }

    const config = STATUS_CONFIG[delivery.status];
    const currentIdx = STATUS_ORDER.indexOf(delivery.status);
    const canCancel = ['REQUESTED', 'ACCEPTED'].includes(delivery.status);
    const canRate = delivery.status === 'DELIVERED' && !delivery.rating;

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchDelivery(); }} />}
        >
            {/* Status Header */}
            <View style={[styles.statusHeader, { backgroundColor: config.color + '15' }]}> 
                <Ionicons name={config.icon as any} size={48} color={config.color} />
                <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
                <Text style={styles.trackingCode}>Tracking: {delivery.trackingCode}</Text>
                <TouchableOpacity style={styles.shareBtn} onPress={handleShareTracking}>
                    <Ionicons name="share-social" size={16} color="#fff" />
                    <Text style={styles.shareBtnText}>Share Tracking Link</Text>
                </TouchableOpacity>
            </View>

            {/* Courier Info */}
            {delivery.courier && (
                <View style={styles.card}>
                    <View style={styles.cardRow}>
                        <Ionicons name="person-circle" size={40} color="#FF6B35" />
                        <View style={{ marginLeft: 12 }}>
                            <Text style={styles.courierName}>{delivery.courier.name}</Text>
                            <Text style={styles.courierLabel}>Your Courier</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Live Map */}
            <View style={styles.mapCard}>
                <View style={styles.mapHeader}>
                    <Ionicons name="map" size={18} color="#FF6B35" />
                    <Text style={styles.mapTitle}>Live Tracking</Text>
                    {courierLocation && <View style={styles.liveDot} />}
                </View>
                {typeof delivery.pickupLat === 'number' && typeof delivery.pickupLng === 'number' &&
                 typeof delivery.dropoffLat === 'number' && typeof delivery.dropoffLng === 'number' ? (
                    <MapView
                        style={styles.map}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={{
                            latitude: delivery.pickupLat,
                            longitude: delivery.pickupLng,
                            latitudeDelta: Math.abs(delivery.dropoffLat - delivery.pickupLat) * 2.5 || 0.05,
                            longitudeDelta: Math.abs(delivery.dropoffLng - delivery.pickupLng) * 2.5 || 0.05,
                        }}
                        region={courierLocation ? {
                            latitude: courierLocation.lat,
                            longitude: courierLocation.lng,
                            latitudeDelta: 0.015,
                            longitudeDelta: 0.015,
                        } : undefined}
                    >
                        {/* Pickup Marker */}
                        <Marker
                            coordinate={{ latitude: delivery.pickupLat, longitude: delivery.pickupLng }}
                            title="Pickup"
                            description={delivery.pickupAddress || 'Pickup Location'}
                            pinColor="#4CAF50"
                        />
                        {/* Dropoff Marker */}
                        <Marker
                            coordinate={{ latitude: delivery.dropoffLat, longitude: delivery.dropoffLng }}
                            title="Dropoff"
                            description={delivery.dropoffAddress || 'Dropoff Location'}
                            pinColor="#F44336"
                        />
                        {/* Courier Marker (real-time) */}
                        {courierLocation && typeof courierLocation.lat === 'number' && typeof courierLocation.lng === 'number' && (
                            <Marker
                                coordinate={{ latitude: courierLocation.lat, longitude: courierLocation.lng }}
                                title="Courier"
                                description="Your courier's live location"
                            >
                                <View style={styles.courierMarker}>
                                    <Ionicons name="bicycle" size={20} color="#fff" />
                                </View>
                            </Marker>
                        )}
                    </MapView>
                ) : (
                    <View style={styles.mapError}>
                        <Ionicons name="location-outline" size={40} color="#ccc" />
                        <Text style={styles.mapErrorText}>Map location unavailable</Text>
                    </View>
                )}
                {courierLocation && (
                    <View style={styles.mapLegend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
                            <Text style={styles.legendText}>Pickup</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: '#FF6B35' }]} />
                            <Text style={styles.legendText}>Courier</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
                            <Text style={styles.legendText}>Dropoff</Text>
                        </View>
                    </View>
                )}
            </View>

            {/* Package Details */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Package</Text>
                <Text style={styles.cardText}>{delivery.packageDesc}</Text>
            </View>

            {/* Route */}
            <View style={styles.card}>
                <View style={styles.routeRow}>
                    <View style={styles.routeDot}>
                        <Ionicons name="ellipse" size={12} color="#4CAF50" />
                        <View style={styles.routeLine} />
                        <Ionicons name="ellipse" size={12} color="#F44336" />
                    </View>
                    <View style={styles.routeInfo}>
                        <View style={styles.routeStop}>
                            <Text style={styles.routeLabel}>Pickup</Text>
                            <Text style={styles.routeAddress}>{delivery.pickupAddress}</Text>
                        </View>
                        <View style={[styles.routeStop, { marginTop: 16 }]}>
                            <Text style={styles.routeLabel}>Dropoff</Text>
                            <Text style={styles.routeAddress}>{delivery.dropoffAddress}</Text>
                            <Text style={styles.receiverText}>To: {delivery.receiverName}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Price & Distance */}
            <View style={styles.card}>
                <View style={styles.priceRow}>
                    <View>
                        <Text style={styles.cardLabel}>Distance</Text>
                        <Text style={styles.cardValue}>{delivery.distanceKm} km</Text>
                    </View>
                    <View>
                        <Text style={styles.cardLabel}>Fee</Text>
                        <Text style={styles.priceValue}>GHS {Number(delivery.price).toFixed(2)}</Text>
                    </View>
                    <View>
                        <Text style={styles.cardLabel}>Payment</Text>
                        <Text style={styles.cardValue}>{delivery.paymentMethod}</Text>
                    </View>
                </View>
            </View>

            {/* Status Timeline */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Status Timeline</Text>
                {STATUS_ORDER.map((status, idx) => {
                    const stepConfig = STATUS_CONFIG[status];
                    const isActive = idx <= currentIdx;
                    const isCurrent = status === delivery.status;
                    return (
                        <View key={status} style={styles.timelineRow}>
                            <View style={[styles.timelineDot, isActive && { backgroundColor: stepConfig.color }]}>
                                {isCurrent && <Ionicons name="checkmark" size={12} color="#fff" />}
                            </View>
                            {idx < STATUS_ORDER.length - 1 && (
                                <View style={[styles.timelineLine, isActive && { backgroundColor: stepConfig.color }]} />
                            )}
                            <Text style={[styles.timelineLabel, isActive && { color: '#333', fontWeight: '600' }]}>
                                {stepConfig.label}
                            </Text>
                        </View>
                    );
                })}
            </View>

            {/* Rating */}
            {canRate && (
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Rate your delivery</Text>
                    <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map(star => (
                            <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                <Ionicons
                                    name={star <= rating ? 'star' : 'star-outline'}
                                    size={36}
                                    color="#FFB800"
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                    <TouchableOpacity style={styles.rateBtn} onPress={handleRate}>
                        <Text style={styles.rateBtnText}>Submit Rating</Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Cancel Button */}
            {canCancel && (
                <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
                    <Ionicons name="close-circle-outline" size={20} color="#F44336" />
                    <Text style={styles.cancelBtnText}>Cancel Delivery</Text>
                </TouchableOpacity>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    content: { padding: 16, paddingBottom: 60 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    errorText: { fontSize: 16, color: '#666' },
    statusHeader: {
        borderRadius: 16,
        alignItems: 'center',
        paddingVertical: 20,
        marginBottom: 14,
    },
    shareBtn: {
        marginTop: 10,
        backgroundColor: '#FF6B35',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    shareBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    statusLabel: { fontSize: 20, fontWeight: '700', marginTop: 8 },
    trackingCode: { fontSize: 14, color: '#666', marginTop: 4, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
    card: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16,
        marginBottom: 12, borderWidth: 1, borderColor: '#f0f0f0',
    },
    cardRow: { flexDirection: 'row', alignItems: 'center' },
    cardTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 8 },
    cardText: { fontSize: 14, color: '#555' },
    cardLabel: { fontSize: 12, color: '#999' },
    cardValue: { fontSize: 15, fontWeight: '600', color: '#333', marginTop: 2 },
    courierName: { fontSize: 16, fontWeight: '700', color: '#333' },
    courierLabel: { fontSize: 12, color: '#999' },
    mapCard: {
        backgroundColor: '#fff', borderRadius: 12, marginBottom: 12,
        borderWidth: 1, borderColor: '#f0f0f0', overflow: 'hidden',
    },
    mapHeader: {
        flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8,
    },
    mapTitle: { fontSize: 15, fontWeight: '700', color: '#333', flex: 1 },
    map: {
        width: '100%', height: 250,
    },
    courierMarker: {
        backgroundColor: '#FF6B35', width: 36, height: 36, borderRadius: 18,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: '#fff',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3, shadowRadius: 4, elevation: 5,
    },
    mapLegend: {
        flexDirection: 'row', justifyContent: 'center', gap: 16, padding: 10,
        borderTopWidth: 1, borderTopColor: '#f0f0f0',
    },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: '#666' },
    liveDot: {
        width: 10, height: 10, borderRadius: 5, backgroundColor: '#4CAF50',
    },
    routeRow: { flexDirection: 'row' },
    routeDot: { alignItems: 'center', marginRight: 12, paddingTop: 4 },
    routeLine: { width: 2, flex: 1, backgroundColor: '#ddd', marginVertical: 4 },
    routeInfo: { flex: 1 },
    routeStop: {},
    routeLabel: { fontSize: 12, color: '#999', fontWeight: '600' },
    routeAddress: { fontSize: 14, color: '#333', marginTop: 2 },
    receiverText: { fontSize: 13, color: '#666', marginTop: 2 },
    priceRow: { flexDirection: 'row', justifyContent: 'space-between' },
    priceValue: { fontSize: 18, fontWeight: '700', color: '#FF6B35', marginTop: 2 },
    timelineRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, position: 'relative' },
    timelineDot: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: '#ddd',
        alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    timelineLine: {
        position: 'absolute', left: 11, top: 24, width: 2, height: 16, backgroundColor: '#ddd',
    },
    timelineLabel: { fontSize: 14, color: '#999' },
    starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 12 },
    rateBtn: {
        backgroundColor: '#FF6B35', borderRadius: 10, padding: 12, alignItems: 'center',
    },
    rateBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    cancelBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 8, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#F44336',
        marginTop: 8,
    },
    cancelBtnText: { color: '#F44336', fontWeight: '600', fontSize: 15 },
    mapError: {
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    mapErrorText: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
    },
});
