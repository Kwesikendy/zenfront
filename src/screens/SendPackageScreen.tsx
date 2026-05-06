import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, ScrollView,
    StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { deliveryService } from '../services/deliveryService';
import { PriceEstimate } from '../types';

export default function SendPackageScreen({ navigation, route }: any) {
    const [packageDesc, setPackageDesc] = useState(route.params?.formState?.packageDesc ?? '');
    const [pickupAddress, setPickupAddress] = useState(route.params?.formState?.pickupAddress ?? '');
    const [pickupPhone, setPickupPhone] = useState(route.params?.formState?.pickupPhone ?? '');
    const [dropoffAddress, setDropoffAddress] = useState(route.params?.formState?.dropoffAddress ?? '');
    const [receiverName, setReceiverName] = useState(route.params?.formState?.receiverName ?? '');
    const [receiverPhone, setReceiverPhone] = useState(route.params?.formState?.receiverPhone ?? '');
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOMO'>('CASH');
    const [estimate, setEstimate] = useState<PriceEstimate | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [pickupLat, setPickupLat] = useState(route.params?.formState?.pickupLat ?? 5.6037);
    const [pickupLng, setPickupLng] = useState(route.params?.formState?.pickupLng ?? -0.1870);
    const [dropoffLat, setDropoffLat] = useState(route.params?.formState?.dropoffLat ?? 5.6350);
    const [dropoffLng, setDropoffLng] = useState(route.params?.formState?.dropoffLng ?? -0.1700);
    const [locationStatus, setLocationStatus] = useState<'loading' | 'granted' | 'denied'>('loading');
    const [pickupSet, setPickupSet] = useState(route.params?.formState?.pickupSet ?? false);
    const [dropoffSet, setDropoffSet] = useState(route.params?.formState?.dropoffSet ?? false);

    // Get current location for pickup on first mount only (skip if form was restored)
    useEffect(() => {
        if (route.params?.formState) return; // form was restored, skip GPS fetch
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLocationStatus('denied');
                return;
            }
            setLocationStatus('granted');
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            setPickupLat(loc.coords.latitude);
            setPickupLng(loc.coords.longitude);
            // Auto-fill pickup address from GPS
            const results = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
            if (results.length > 0) {
                const r = results[0];
                const parts = [r.name, r.street, r.district, r.city].filter(Boolean);
                setPickupAddress(parts.join(', '));
                setPickupSet(true);
            }
        })();
    }, []);

    // Receive location results from LocationPicker
    useEffect(() => {
        if (route.params?.pickupResult) {
            const { lat, lng, address } = route.params.pickupResult;
            setPickupLat(lat);
            setPickupLng(lng);
            setPickupAddress(address);
            setPickupSet(true);
            setEstimate(null);
        }
        if (route.params?.dropoffResult) {
            const { lat, lng, address } = route.params.dropoffResult;
            setDropoffLat(lat);
            setDropoffLng(lng);
            setDropoffAddress(address);
            setDropoffSet(true);
            setEstimate(null);
        }
    }, [route.params?.pickupResult, route.params?.dropoffResult]);

    const getEstimate = async () => {
        setLoading(true);
        try {
            const result = await deliveryService.getPriceEstimate(
                pickupLat, pickupLng, dropoffLat, dropoffLng
            );
            setEstimate(result);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Could not get price estimate');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!packageDesc || !pickupAddress || !pickupPhone || !dropoffAddress || !receiverName || !receiverPhone) {
            Alert.alert('Missing Fields', 'Please fill in all fields');
            return;
        }
        if (!dropoffSet) {
            Alert.alert('Dropoff Required', 'Please select a dropoff location on the map');
            return;
        }

        setSubmitting(true);
        try {
            const delivery = await deliveryService.createDelivery({
                packageDesc,
                pickupAddress,
                pickupLat,
                pickupLng,
                pickupPhone,
                dropoffAddress,
                dropoffLat,
                dropoffLng,
                receiverName,
                receiverPhone,
                paymentMethod,
            });

            Alert.alert(
                'Delivery Requested!',
                `Tracking code: ${delivery.trackingCode}\nPrice: GHS ${Number(delivery.price).toFixed(2)}\n\nWe're finding a courier for you.`,
                [{ text: 'Track', onPress: () => navigation.navigate('DeliveryTracking', { deliveryId: delivery.id }) }]
            );
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Could not create delivery');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>
                <View style={styles.header}>
                    <Ionicons name="cube-outline" size={40} color="#FF6B35" />
                    <Text style={styles.title}>Send a Package</Text>
                    <Text style={styles.subtitle}>Deliver anything, anywhere in the city</Text>
                </View>

                {/* Package Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>What are you sending?</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Bag of clothes, documents, food..."
                        value={packageDesc}
                        onChangeText={setPackageDesc}
                        placeholderTextColor="#999"
                    />
                </View>

                {/* Pickup */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        <Ionicons name="location" size={16} color="#4CAF50" /> Pickup Details
                    </Text>
                    <TouchableOpacity
                        style={[styles.mapPickerBtn, pickupSet && styles.mapPickerBtnSet]}
                        onPress={() => navigation.navigate('LocationPicker', {
                            type: 'pickup', initialLat: pickupLat, initialLng: pickupLng,
                            formState: { packageDesc, pickupAddress, pickupPhone, dropoffAddress, receiverName, receiverPhone, pickupLat, pickupLng, dropoffLat, dropoffLng, pickupSet, dropoffSet },
                        })}
                    >
                        <Ionicons name="map-outline" size={18} color={pickupSet ? '#4CAF50' : '#FF6B35'} />
                        <Text style={[styles.mapPickerText, pickupSet && { color: '#333' }]} numberOfLines={1}>
                            {pickupSet ? pickupAddress : 'Pick Pickup Location on Map'}
                        </Text>
                        {pickupSet && <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />}
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Your phone number"
                        value={pickupPhone}
                        onChangeText={setPickupPhone}
                        keyboardType="phone-pad"
                        placeholderTextColor="#999"
                    />
                </View>

                {/* Dropoff */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>
                        <Ionicons name="flag" size={16} color="#F44336" /> Dropoff Details
                    </Text>
                    <TouchableOpacity
                        style={[styles.mapPickerBtn, dropoffSet && styles.mapPickerBtnSet]}
                        onPress={() => navigation.navigate('LocationPicker', {
                            type: 'dropoff', initialLat: dropoffLat, initialLng: dropoffLng,
                            formState: { packageDesc, pickupAddress, pickupPhone, dropoffAddress, receiverName, receiverPhone, pickupLat, pickupLng, dropoffLat, dropoffLng, pickupSet, dropoffSet },
                        })}
                    >
                        <Ionicons name="map-outline" size={18} color={dropoffSet ? '#F44336' : '#FF6B35'} />
                        <Text style={[styles.mapPickerText, dropoffSet && { color: '#333' }]} numberOfLines={1}>
                            {dropoffSet ? dropoffAddress : 'Pick Dropoff Location on Map'}
                        </Text>
                        {dropoffSet && <Ionicons name="checkmark-circle" size={18} color="#F44336" />}
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder="Receiver's name"
                        value={receiverName}
                        onChangeText={setReceiverName}
                        placeholderTextColor="#999"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Receiver's phone number"
                        value={receiverPhone}
                        onChangeText={setReceiverPhone}
                        keyboardType="phone-pad"
                        placeholderTextColor="#999"
                    />
                </View>

                {/* Payment Method */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <View style={styles.paymentRow}>
                        <TouchableOpacity
                            style={[styles.paymentOption, paymentMethod === 'CASH' && styles.paymentSelected]}
                            onPress={() => setPaymentMethod('CASH')}
                        >
                            <Ionicons name="cash-outline" size={20} color={paymentMethod === 'CASH' ? '#fff' : '#333'} />
                            <Text style={[styles.paymentText, paymentMethod === 'CASH' && styles.paymentTextSelected]}>Cash</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.paymentOption, paymentMethod === 'MOMO' && styles.paymentSelected]}
                            onPress={() => setPaymentMethod('MOMO')}
                        >
                            <Ionicons name="phone-portrait-outline" size={20} color={paymentMethod === 'MOMO' ? '#fff' : '#333'} />
                            <Text style={[styles.paymentText, paymentMethod === 'MOMO' && styles.paymentTextSelected]}>MoMo</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Price Estimate */}
                <TouchableOpacity style={styles.estimateBtn} onPress={getEstimate} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#FF6B35" />
                    ) : (
                        <Text style={styles.estimateBtnText}>Get Price Estimate</Text>
                    )}
                </TouchableOpacity>

                {estimate && (
                    <View style={styles.estimateCard}>
                        <View style={styles.estimateRow}>
                            <Text style={styles.estimateLabel}>Distance</Text>
                            <Text style={styles.estimateValue}>{estimate.distanceKm} km</Text>
                        </View>
                        <View style={styles.estimateRow}>
                            <Text style={styles.estimateLabel}>Delivery Fee</Text>
                            <Text style={styles.estimatePrice}>GHS {estimate.price.toFixed(2)}</Text>
                        </View>
                    </View>
                )}

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
                    onPress={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Ionicons name="send" size={20} color="#fff" />
                            <Text style={styles.submitBtnText}>Request Courier</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    content: { padding: 20, paddingBottom: 60 },
    header: { alignItems: 'center', marginBottom: 24 },
    title: { fontSize: 24, fontWeight: '700', color: '#1a1a1a', marginTop: 8 },
    subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 10 },
    input: {
        backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 15,
        borderWidth: 1, borderColor: '#e0e0e0', marginBottom: 10, color: '#1a1a1a',
    },
    mapPickerBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#fff', borderRadius: 12, padding: 14,
        borderWidth: 1.5, borderColor: '#FF6B35', borderStyle: 'dashed', marginBottom: 10,
    },
    mapPickerBtnSet: {
        borderStyle: 'solid', borderColor: '#e0e0e0',
    },
    mapPickerText: { flex: 1, fontSize: 14, color: '#FF6B35', fontWeight: '500' },
    paymentRow: { flexDirection: 'row', gap: 12 },
    paymentOption: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 8, padding: 14, borderRadius: 12, backgroundColor: '#fff',
        borderWidth: 1, borderColor: '#e0e0e0',
    },
    paymentSelected: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
    paymentText: { fontSize: 15, fontWeight: '600', color: '#333' },
    paymentTextSelected: { color: '#fff' },
    estimateBtn: {
        padding: 14, borderRadius: 12, borderWidth: 2, borderColor: '#FF6B35',
        alignItems: 'center', marginBottom: 16,
    },
    estimateBtnText: { fontSize: 15, fontWeight: '600', color: '#FF6B35' },
    estimateCard: {
        backgroundColor: '#fff', borderRadius: 12, padding: 16,
        borderWidth: 1, borderColor: '#e0e0e0', marginBottom: 20,
    },
    estimateRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    estimateLabel: { fontSize: 14, color: '#666' },
    estimateValue: { fontSize: 14, fontWeight: '600', color: '#333' },
    estimatePrice: { fontSize: 18, fontWeight: '700', color: '#FF6B35' },
    submitBtn: {
        backgroundColor: '#FF6B35', borderRadius: 12, padding: 16,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    },
    submitBtnDisabled: { opacity: 0.6 },
    submitBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
