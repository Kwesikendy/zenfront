import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

interface LocationResult {
    lat: number;
    lng: number;
    address: string;
}

export default function LocationPickerScreen({ route, navigation }: any) {
    const { type, initialLat, initialLng } = route.params;
    const isPickup = type === 'pickup';

    const mapRef = useRef<MapView>(null);
    const [markerCoord, setMarkerCoord] = useState({
        latitude: initialLat || 5.6037,
        longitude: initialLng || -0.1870,
    });
    const [address, setAddress] = useState('Loading address...');
    const [loading, setLoading] = useState(true);
    const [geocoding, setGeocoding] = useState(false);

    useEffect(() => {
        (async () => {
            if (!initialLat || !initialLng) {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                    const coord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
                    setMarkerCoord(coord);
                    mapRef.current?.animateToRegion({
                        ...coord,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }, 500);
                    reverseGeocode(coord.latitude, coord.longitude);
                }
            } else {
                reverseGeocode(initialLat, initialLng);
            }
            setLoading(false);
        })();
    }, []);

    const reverseGeocode = async (lat: number, lng: number) => {
        setGeocoding(true);
        try {
            const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
            if (results.length > 0) {
                const r = results[0];
                const parts = [r.name, r.street, r.district, r.city, r.region].filter(Boolean);
                setAddress(parts.join(', ') || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            } else {
                setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
            }
        } catch {
            setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        } finally {
            setGeocoding(false);
        }
    };

    const handleRegionChangeComplete = (region: Region) => {
        const coord = { latitude: region.latitude, longitude: region.longitude };
        setMarkerCoord(coord);
        reverseGeocode(region.latitude, region.longitude);
    };

    const handleConfirm = () => {
        const result: LocationResult = {
            lat: markerCoord.latitude,
            lng: markerCoord.longitude,
            address,
        };
        const formState = route.params?.formState || {};
        navigation.navigate('SendPackage', {
            [`${type}Result`]: result,
            formState,
        });
    };

    const handleMyLocation = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const coord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setMarkerCoord(coord);
        mapRef.current?.animateToRegion({
            ...coord,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
        }, 500);
        reverseGeocode(coord.latitude, coord.longitude);
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#FF6B35" />
                <Text style={styles.loadingText}>Getting your location...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={[styles.headerDot, { backgroundColor: isPickup ? '#4CAF50' : '#F44336' }]} />
                <Text style={styles.headerTitle}>
                    {isPickup ? 'Set Pickup Location' : 'Set Dropoff Location'}
                </Text>
            </View>

            {/* Instruction */}
            <View style={styles.instruction}>
                <Ionicons name="hand-left-outline" size={16} color="#666" />
                <Text style={styles.instructionText}>Drag the map to move the pin to the exact location</Text>
            </View>

            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={{
                        latitude: markerCoord.latitude,
                        longitude: markerCoord.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    }}
                    onRegionChangeComplete={handleRegionChangeComplete}
                />
                {/* Fixed center pin */}
                <View style={styles.centerPin} pointerEvents="none">
                    <Ionicons
                        name="location"
                        size={40}
                        color={isPickup ? '#4CAF50' : '#F44336'}
                    />
                </View>

                {/* My Location FAB */}
                <TouchableOpacity style={styles.myLocationBtn} onPress={handleMyLocation}>
                    <Ionicons name="locate" size={24} color="#FF6B35" />
                </TouchableOpacity>
            </View>

            {/* Address Bar */}
            <View style={styles.addressBar}>
                <Ionicons name="location-outline" size={20} color={isPickup ? '#4CAF50' : '#F44336'} />
                <View style={styles.addressContent}>
                    {geocoding ? (
                        <ActivityIndicator size="small" color="#FF6B35" />
                    ) : (
                        <Text style={styles.addressText} numberOfLines={2}>{address}</Text>
                    )}
                </View>
            </View>

            {/* Confirm Button */}
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.confirmText}>Confirm {isPickup ? 'Pickup' : 'Dropoff'} Location</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 12, fontSize: 14, color: '#666' },
    header: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 16, paddingTop: Platform.OS === 'ios' ? 8 : 12, paddingBottom: 8,
        backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee',
    },
    headerDot: { width: 12, height: 12, borderRadius: 6 },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#333' },
    instruction: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#FFF8E1',
    },
    instructionText: { fontSize: 13, color: '#666', flex: 1 },
    mapContainer: { flex: 1, position: 'relative' },
    map: { flex: 1 },
    centerPin: {
        position: 'absolute', top: '50%', left: '50%',
        marginLeft: -20, marginTop: -40,
    },
    myLocationBtn: {
        position: 'absolute', bottom: 16, right: 16,
        backgroundColor: '#fff', width: 48, height: 48, borderRadius: 24,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
    },
    addressBar: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingHorizontal: 16, paddingVertical: 14,
        backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee',
    },
    addressContent: { flex: 1 },
    addressText: { fontSize: 14, color: '#333', lineHeight: 20 },
    confirmBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        backgroundColor: '#FF6B35', marginHorizontal: 16, marginBottom: Platform.OS === 'ios' ? 34 : 16,
        marginTop: 8, padding: 16, borderRadius: 12,
    },
    confirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
