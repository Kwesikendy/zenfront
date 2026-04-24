import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

interface LocationResult {
    lat: number;
    lng: number;
    address: string;
}

const buildMapHtml = (pinColor: string) => `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
    <style>
        body { margin: 0; padding: 0; }
        #map { width: 100vw; height: 100vh; }
        #pin {
            position: absolute; top: 50%; left: 50%;
            transform: translate(-50%, -100%);
            z-index: 1000; pointer-events: none;
        }
    </style>
</head>
<body>
    <div id="map"></div>
    <div id="pin">
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="${pinColor}" stroke="#000" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3" fill="#fff"></circle>
        </svg>
    </div>
    <script>
        var map = L.map('map', { zoomControl: false }).setView([5.6037, -0.1870], 15);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

        map.on('moveend', function() {
            var center = map.getCenter();
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'location_update', lat: center.lat, lng: center.lng }));
        });

        document.addEventListener('message', function(event) { handleMsg(event.data); });
        window.addEventListener('message', function(event) { handleMsg(event.data); });

        function handleMsg(data) {
            try {
                var msg = JSON.parse(data);
                if (msg.type === 'set_location') {
                    map.setView([msg.lat, msg.lng], 17);
                }
            } catch(e) {}
        }
    <\/script>
</body>
</html>
`;

export default function LocationPickerScreen({ route, navigation }: any) {
    const { type, initialLat, initialLng } = route.params;
    const isPickup = type === 'pickup';

    const webViewRef = useRef<WebView>(null);
    const [center, setCenter] = useState<{ lat: number; lng: number }>({
        lat: initialLat || 5.6037,
        lng: initialLng || -0.1870,
    });
    const [address, setAddress] = useState('Loading address...');
    const [loading, setLoading] = useState(true);
    const [geocoding, setGeocoding] = useState(false);
    const [mapReady, setMapReady] = useState(false);

    useEffect(() => {
        (async () => {
            if (!initialLat || !initialLng) {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                    const coord = { lat: loc.coords.latitude, lng: loc.coords.longitude };
                    setCenter(coord);
                    if (mapReady) {
                        webViewRef.current?.postMessage(JSON.stringify({ type: 'set_location', lat: coord.lat, lng: coord.lng }));
                    }
                    reverseGeocode(coord.lat, coord.lng);
                }
            } else {
                reverseGeocode(initialLat, initialLng);
            }
            setLoading(false);
        })();
    }, [mapReady]);

    // When map becomes ready, send the initial location
    useEffect(() => {
        if (mapReady && center) {
            webViewRef.current?.postMessage(JSON.stringify({ type: 'set_location', lat: center.lat, lng: center.lng }));
        }
    }, [mapReady]);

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

    const handleMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'location_update') {
                setCenter({ lat: data.lat, lng: data.lng });
                reverseGeocode(data.lat, data.lng);
            }
        } catch (e) {
            console.error('WebView message error:', e);
        }
    };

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
        webViewRef.current?.postMessage(JSON.stringify({ type: 'set_location', lat: coord.lat, lng: coord.lng }));
        reverseGeocode(coord.lat, coord.lng);
    };

    const pinColor = isPickup ? '#4CAF50' : '#F44336';

    if (loading && !mapReady) {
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

            {/* Instruction */}
            <View style={styles.instruction}>
                <Ionicons name="hand-left-outline" size={16} color="#666" />
                <Text style={styles.instructionText}>Drag the map to move the pin to the exact location</Text>
            </View>

            {/* Map (WebView + Leaflet) */}
            <View style={styles.mapContainer}>
                <WebView
                    ref={webViewRef}
                    source={{ html: buildMapHtml(pinColor) }}
                    style={styles.map}
                    onMessage={handleMessage}
                    onLoadEnd={() => setMapReady(true)}
                    javaScriptEnabled
                    domStorageEnabled
                />

                {/* My Location FAB */}
                <TouchableOpacity style={styles.myLocationBtn} onPress={handleMyLocation}>
                    <Ionicons name="locate" size={24} color="#FF6B35" />
                </TouchableOpacity>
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
