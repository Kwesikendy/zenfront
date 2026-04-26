import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform,
    TextInput, Keyboard, Alert,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

interface LocationResult {
    lat: number;
    lng: number;
    address: string;
}

interface GeocodeResult {
    formatted_address: string;
    geometry: {
        location: {
            lat: number;
            lng: number;
        };
    };
}

export default function LocationPickerScreen({ route, navigation }: any) {
    const { type, initialLat, initialLng } = route.params;
    const isPickup = type === 'pickup';

    const mapRef = useRef<MapView>(null);
    const [center, setCenter] = useState<{ lat: number; lng: number }>({
        lat: initialLat || 5.6037,
        lng: initialLng || -0.1870,
    });
    const [address, setAddress] = useState('Loading address...');
    const [loading, setLoading] = useState(true);
    const [geocoding, setGeocoding] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<GeocodeResult[]>([]);

    useEffect(() => {
        (async () => {
            if (!initialLat || !initialLng) {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                    const coord = { lat: loc.coords.latitude, lng: loc.coords.longitude };
                    setCenter(coord);
                    reverseGeocode(coord.lat, coord.lng);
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

    const handleRegionChangeComplete = useCallback((region: any) => {
        setCenter({ lat: region.latitude, lng: region.longitude });
        reverseGeocode(region.latitude, region.longitude);
    }, []);

    const handleConfirm = () => {
        const result: LocationResult = {
            lat: center.lat,
            lng: center.lng,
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
        const coord = { lat: loc.coords.latitude, lng: loc.coords.longitude };
        setCenter(coord);
        mapRef.current?.animateToRegion({
            latitude: coord.lat,
            longitude: coord.lng,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
        }, 1000);
        reverseGeocode(coord.lat, coord.lng);
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;
        setSearching(true);
        Keyboard.dismiss();
        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(searchQuery)}&key=AIzaSyBrJ_hBmKoBD1GE8mMEaD57WnZLZbqJbeU`
            );
            const data = await response.json();
            if (data.results && data.results.length > 0) {
                setSearchResults(data.results.slice(0, 5));
            } else {
                Alert.alert('No results', 'No locations found for your search.');
                setSearchResults([]);
            }
        } catch (e) {
            Alert.alert('Error', 'Failed to search. Please try again.');
        } finally {
            setSearching(false);
        }
    };

    const handleSelectResult = (result: GeocodeResult) => {
        const lat = result.geometry.location.lat;
        const lng = result.geometry.location.lng;
        setCenter({ lat, lng });
        setAddress(result.formatted_address);
        setSearchResults([]);
        setSearchQuery('');
        mapRef.current?.animateToRegion({
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.015,
            longitudeDelta: 0.015,
        }, 1000);
    };

    const pinColor = isPickup ? '#4CAF50' : '#F44336';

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
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#333" />
                </TouchableOpacity>
                <View style={[styles.headerDot, { backgroundColor: pinColor }]} />
                <Text style={styles.headerTitle}>
                    {isPickup ? 'Set Pickup Location' : 'Set Dropoff Location'}
                </Text>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={18} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search location (e.g., Accra Mall, Circle)"
                    placeholderTextColor="#999"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                />
                {searching ? (
                    <ActivityIndicator size="small" color="#FF6B35" style={styles.searchLoader} />
                ) : (
                    <TouchableOpacity onPress={handleSearch} style={styles.searchButton}>
                        <Text style={styles.searchButtonText}>Search</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Search Results */}
            {searchResults.length > 0 && (
                <View style={styles.resultsContainer}>
                    {searchResults.map((result, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.resultItem}
                            onPress={() => handleSelectResult(result)}
                        >
                            <Ionicons name="location-outline" size={16} color="#666" />
                            <Text style={styles.resultText} numberOfLines={2}>{result.formatted_address}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={{
                        latitude: center.lat,
                        longitude: center.lng,
                        latitudeDelta: 0.015,
                        longitudeDelta: 0.015,
                    }}
                    onRegionChangeComplete={handleRegionChangeComplete}
                >
                    <Marker
                        coordinate={{ latitude: center.lat, longitude: center.lng }}
                        pinColor={pinColor}
                        title={isPickup ? 'Pickup' : 'Dropoff'}
                    />
                </MapView>

                {/* Center Pin Overlay */}
                <View style={styles.centerPin} pointerEvents="none">
                    <Ionicons name="location" size={40} color={pinColor} />
                </View>

                {/* My Location FAB */}
                <TouchableOpacity style={styles.myLocationBtn} onPress={handleMyLocation}>
                    <Ionicons name="locate" size={24} color="#FF6B35" />
                </TouchableOpacity>
            </View>

            {/* Instruction */}
            <View style={styles.instruction}>
                <Ionicons name="hand-left-outline" size={16} color="#666" />
                <Text style={styles.instructionText}>Drag the map to adjust the pin location</Text>
            </View>

            {/* Address Bar */}
            <View style={styles.addressBar}>
                <Ionicons name="location-outline" size={20} color={pinColor} />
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
    backBtn: { marginRight: 4 },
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
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -20,
        marginTop: -40,
        zIndex: 10,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 12,
        marginTop: 8,
        marginBottom: 4,
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#eee',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    searchIcon: { marginRight: 8 },
    searchInput: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 14,
        color: '#333',
    },
    searchButton: {
        backgroundColor: '#FF6B35',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    searchButtonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    searchLoader: { marginHorizontal: 8 },
    resultsContainer: {
        backgroundColor: '#fff',
        marginHorizontal: 12,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        zIndex: 20,
        maxHeight: 200,
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    resultText: {
        flex: 1,
        fontSize: 13,
        color: '#333',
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
