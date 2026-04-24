import React, { useRef, useState, useEffect } from 'react';
import { View, Modal, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import ScaleButton from './ScaleButton';
import { LinearGradient } from 'expo-linear-gradient';

// Load the local HTML file (needs to be bundled properly, or we can inline the HTML string for simplicity/reliability in Expo Go)
// For simplicity in development, we'll inline the HTML string we created earlier.
// In production, require('./assets/leaflet_map.html') works if configured.

const LEAFLET_HTML = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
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
        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#FF6B35" stroke="#000" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3" fill="#fff"></circle>
        </svg>
    </div>
    <script>
        var map = L.map('map', { zoomControl: false }).setView([5.6037, -0.1870], 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

        var vendorMarker = null;
        var routeLine = null;

        // Custom vendor icon (shop/store)
        var vendorIcon = L.divIcon({
            html: '<div style="background:#4CAF50;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"><span style="font-size:20px;">🏪</span></div>',
            className: '',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
        });

        map.on('moveend', function() {
            var center = map.getCenter();
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'location_update', lat: center.lat, lng: center.lng }));
            
            // Update route line if vendor exists
            if (vendorMarker && routeLine) {
                map.removeLayer(routeLine);
            }
            if (vendorMarker) {
                var vendorPos = vendorMarker.getLatLng();
                routeLine = L.polyline([vendorPos, center], { 
                    color: '#FF6B35', 
                    weight: 3, 
                    opacity: 0.7,
                    dashArray: '10, 10'
                }).addTo(map);
            }
        });

        // Handle incoming messages
        document.addEventListener('message', function(event) { handleMessage(event.data); });
        window.addEventListener('message', function(event) { handleMessage(event.data); });

        function handleMessage(data) {
             try {
                var message = JSON.parse(data);
                if (message.type === 'set_location') {
                    map.setView([message.lat, message.lng], 17);
                } else if (message.type === 'set_vendor') {
                    // Add vendor marker
                    if (vendorMarker) map.removeLayer(vendorMarker);
                    vendorMarker = L.marker([message.lat, message.lng], { icon: vendorIcon }).addTo(map);
                    
                    // Fit bounds to show both vendor and current center
                    var bounds = L.latLngBounds([vendorMarker.getLatLng(), map.getCenter()]);
                    map.fitBounds(bounds, { padding: [80, 80], maxZoom: 15 });
                }
            } catch (e) {}
        }
    </script>
</body>
</html>
`;

interface LocationPickerProps {
    visible: boolean;
    onClose: () => void;
    onSelectLocation: (location: { address: string; lat: number; lng: number }) => void;
    vendorLat?: number;
    vendorLng?: number;
    restaurantName?: string;
}

export default function LocationPickerModal({ visible, onClose, onSelectLocation, vendorLat, vendorLng, restaurantName }: LocationPickerProps) {
    const webViewRef = useRef<WebView>(null);
    const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null);
    const [address, setAddress] = useState('Selecting location...');
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);
    const [distance, setDistance] = useState<number | null>(null);

    // Haversine distance calculation
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // Earth radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    // Initial user location
    useEffect(() => {
        if (visible) {
            (async () => {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setAddress('Permission to access location was denied');
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                const { latitude, longitude } = location.coords;

                // Move map to user
                setTimeout(() => {
                    const message = JSON.stringify({ type: 'set_location', lat: latitude, lng: longitude });
                    webViewRef.current?.postMessage(message);
                    setCenter({ lat: latitude, lng: longitude });

                    // Send vendor location if available
                    if (vendorLat && vendorLng) {
                        const vendorMessage = JSON.stringify({ type: 'set_vendor', lat: vendorLat, lng: vendorLng });
                        webViewRef.current?.postMessage(vendorMessage);

                        // Calculate initial distance
                        const dist = calculateDistance(vendorLat, vendorLng, latitude, longitude);
                        setDistance(dist);
                    }
                }, 1000); // Wait for WebView to load
            })();
        }
    }, [visible, vendorLat, vendorLng]);

    // Reverse Geocode when center changes (debounced ideally, but here on confirm mostly)
    useEffect(() => {
        if (center) {
            // Update distance if vendor coords available
            if (vendorLat && vendorLng) {
                const dist = calculateDistance(vendorLat, vendorLng, center.lat, center.lng);
                setDistance(dist);
            }
            setAddress(`${center.lat.toFixed(4)}, ${center.lng.toFixed(4)}`);
        }
    }, [center, vendorLat, vendorLng]);

    const handleMessage = (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'location_update') {
                setCenter({ lat: data.lat, lng: data.lng });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleConfirm = async () => {
        if (!center) return;
        setConfirming(true);
        try {
            // Reverse Geocode
            const reverseGeocode = await Location.reverseGeocodeAsync({ latitude: center.lat, longitude: center.lng });
            if (reverseGeocode.length > 0) {
                const item = reverseGeocode[0];
                const formattedAddress = `${item.street || ''} ${item.name || ''}, ${item.city || ''}`; // Simple format
                onSelectLocation({ address: formattedAddress, lat: center.lat, lng: center.lng });
                onClose();
            } else {
                onSelectLocation({ address: 'Unknown Location', lat: center.lat, lng: center.lng });
                onClose();
            }
        } catch (error) {
            console.error(error);
            onSelectLocation({ address: 'Pinned Location', lat: center.lat, lng: center.lng });
            onClose();
        } finally {
            setConfirming(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Set Delivery Location</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={28} color="#333" />
                    </TouchableOpacity>
                </View>

                <View style={styles.mapContainer}>
                    <WebView
                        ref={webViewRef}
                        source={{ html: LEAFLET_HTML }}
                        style={styles.webview}
                        onMessage={handleMessage}
                        onLoadEnd={() => setLoading(false)}
                    />
                    {loading && (
                        <View style={styles.loadingOverlay}>
                            <ActivityIndicator size="large" color="#FF6B35" />
                        </View>
                    )}
                </View>

                <View style={styles.footer}>
                    {restaurantName && distance !== null && (
                        <View style={styles.distanceBox}>
                            <Ionicons name="navigate" size={18} color="#4CAF50" />
                            <Text style={styles.distanceText}>
                                {distance.toFixed(1)} km from {restaurantName}
                            </Text>
                        </View>
                    )}

                    <View style={styles.addressBox}>
                        <Ionicons name="location" size={20} color="#FF6B35" />
                        <Text style={styles.addressText} numberOfLines={1}>{address}</Text>
                    </View>

                    <ScaleButton onPress={handleConfirm} style={styles.confirmButton}>
                        <LinearGradient colors={['#FF6B35', '#FF8C61']} style={styles.gradient}>
                            {confirming ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.confirmText}>Confirm Location</Text>
                            )}
                        </LinearGradient>
                    </ScaleButton>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
    title: { fontSize: 18, fontWeight: 'bold' },
    mapContainer: { flex: 1 },
    webview: { flex: 1 },
    loadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' },
    footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#eee', backgroundColor: '#fff' },
    distanceBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E8F5E9', padding: 12, borderRadius: 12, marginBottom: 12 },
    distanceText: { marginLeft: 8, fontSize: 14, color: '#2E7D32', fontWeight: '600', flex: 1 },
    addressBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f5f5f5', padding: 12, borderRadius: 12, marginBottom: 16 },
    addressText: { marginLeft: 8, fontSize: 14, color: '#333', flex: 1 },
    confirmButton: { borderRadius: 14, overflow: 'hidden' },
    gradient: { padding: 16, alignItems: 'center' },
    confirmText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
