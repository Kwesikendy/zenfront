import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TextInput,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useCart } from '../contexts/CartContext';
import { orderService } from '../services/orderService';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import ScaleButton from '../components/ScaleButton';
import PaymentWebView from '../components/PaymentWebView';
import LocationPickerModal from '../components/LocationPickerModal';
import { Ionicons } from '@expo/vector-icons';

export default function CheckoutScreen({ navigation }: any) {
    const { items, getTotal, clearCart } = useCart();
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOMO' | 'CARD'>('CASH');
    const [deliveryType, setDeliveryType] = useState<'PICKUP' | 'DELIVERY'>('PICKUP');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentUrl, setPaymentUrl] = useState('');
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
    const [currentTicketCode, setCurrentTicketCode] = useState<string>('');

    // Location State
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [deliveryLocation, setDeliveryLocation] = useState<{ address: string; lat: number; lng: number } | null>(null);
    const [distance, setDistance] = useState(0);
    const [restaurantData, setRestaurantData] = useState<{ name: string; latitude: number; longitude: number } | null>(null);

    // Fetch restaurant data when cart has items
    useEffect(() => {
        const fetchRestaurant = async () => {
            if (items.length > 0) {
                try {
                    const { restaurantService } = await import('../services/restaurantService');
                    const restaurant = await restaurantService.getById(items[0].restaurantId);
                    setRestaurantData({
                        name: restaurant.name,
                        latitude: restaurant.latitude || 5.6037,
                        longitude: restaurant.longitude || -0.1870
                    });
                } catch (error) {
                    console.error('Failed to fetch restaurant:', error);
                    // Use default coords if fetch fails
                    setRestaurantData({ name: 'Restaurant', latitude: 5.6037, longitude: -0.1870 });
                }
            }
        };
        fetchRestaurant();
    }, [items]);

    // Get restaurant coordinates from cart items (all items from same restaurant)
    const RESTAURANT_COORDS = {
        lat: restaurantData?.latitude || 5.6037,
        lng: restaurantData?.longitude || -0.1870
    };
    const restaurantName = restaurantData?.name || 'Restaurant';

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // Radius of the earth in km
        const dLat = deg2rad(lat2 - lat1);
        const dLon = deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return d;
    };

    const deg2rad = (deg: number) => deg * (Math.PI / 180);

    const getDeliveryFee = () => {
        if (deliveryType === 'PICKUP') return 0;
        if (!distance) return 0;
        const baseFee = 10;
        const perKm = 2;
        return baseFee + (distance * perKm);
    };

    const handleSelectLocation = (loc: { address: string; lat: number; lng: number }) => {
        setDeliveryLocation(loc);
        const dist = calculateDistance(RESTAURANT_COORDS.lat, RESTAURANT_COORDS.lng, loc.lat, loc.lng);
        setDistance(dist);
    };

    const handlePlaceOrder = async () => {
        if (paymentMethod === 'MOMO' && !phoneNumber) {
            Alert.alert('Error', 'Please enter your phone number for Mobile Money payment');
            return;
        }

        if (deliveryType === 'DELIVERY' && !deliveryLocation) {
            Alert.alert('Error', 'Please select a delivery location');
            return;
        }

        setLoading(true);
        try {
            // Get restaurant ID from first item (all items should be from same restaurant)
            const restaurantId = items[0].restaurantId;

            const orderItems = items.map((item) => ({
                menuItemId: item.menuItem.id,
                qty: item.quantity,
                options: item.selectedOptions,
            }));

            // Add delivery fee to total logic if backend supported it, for now client calculation visual only
            // Ideally backend recalculates total.

            console.log('Sending order request:', { restaurantId, items: orderItems, paymentMethod });
            const result = await orderService.create(
                restaurantId,
                orderItems,
                paymentMethod,
                phoneNumber || undefined,
                deliveryType === 'DELIVERY' ? deliveryLocation! : undefined
            );
            console.log('Order created result:', result);

            // Store order info for later use  
            setCurrentOrderId(result.order.id);
            setCurrentTicketCode(result.order.ticketCode || 'UNKNOWN');

            if (result.paymentUrl) {
                console.log('Opening payment modal with URL:', result.paymentUrl);
                // Show in-app WebView instead of external browser
                setPaymentUrl(result.paymentUrl);
                setShowPaymentModal(true);
            } else {
                console.log('No payment URL returned');
                // Cash order - clear cart and show success
                clearCart();
                Alert.alert(
                    'Order Placed! 🎉',
                    `Your ticket number is: ${result.order.ticketCode}\n\nPlease wait for your number to be called!`,
                    [
                        {
                            text: 'View Ticket',
                            onPress: () => navigation.navigate('Home', { screen: 'Orders' }),
                        },
                    ]
                );
            }
        } catch (error: any) {
            Alert.alert('Order Failed', error.response?.data?.error || 'Please try again');
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = async () => {
        setShowPaymentModal(false);
        setLoading(true);

        try {
            // Verify payment with backend
            if (currentOrderId) {
                const verify = await orderService.verifyPayment(currentOrderId);
                if (verify.success) {
                    clearCart();
                    Alert.alert(
                        'Payment Successful! 🎉',
                        `Order #${currentTicketCode} is confirmed!\n\nPlease wait for your number to be called.`,
                        [{ text: 'View Ticket', onPress: () => navigation.navigate('Home', { screen: 'Orders' }) }]
                    );
                } else {
                    Alert.alert('Payment Issue', 'Please contact support if money was deducted.');
                }
            }
        } catch (error) {
            // Even if verification fails, payment might have gone through
            clearCart();
            Alert.alert(
                'Order Received',
                'Your payment is being processed. Check your orders for updates.',
                [{ text: 'OK', onPress: () => navigation.navigate('Home', { screen: 'Orders' }) }]
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentClose = () => {
        setShowPaymentModal(false);
        Alert.alert(
            'Payment Cancelled',
            'Your order was not completed. Would you like to try again?',
            [
                { text: 'Cancel Order', style: 'destructive' },
                { text: 'Try Again', onPress: () => setShowPaymentModal(true) }
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <LinearGradient
                colors={['#FF6B35', '#FF8C61']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Checkout</Text>
            </LinearGradient>

            <Animatable.View animation="fadeInUp" duration={600} style={styles.content}>

                {/* Delivery Toggle Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Type</Text>
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleButton, deliveryType === 'PICKUP' && styles.toggleActive]}
                            onPress={() => setDeliveryType('PICKUP')}
                        >
                            <Text style={[styles.toggleText, deliveryType === 'PICKUP' && styles.toggleTextActive]}>Pickup</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleButton, deliveryType === 'DELIVERY' && styles.toggleActive]}
                            onPress={() => setDeliveryType('DELIVERY')}
                        >
                            <Text style={[styles.toggleText, deliveryType === 'DELIVERY' && styles.toggleTextActive]}>Delivery</Text>
                        </TouchableOpacity>
                    </View>

                    {deliveryType === 'DELIVERY' && (
                        <View style={styles.locationContainer}>
                            <TouchableOpacity style={styles.locationButton} onPress={() => setShowLocationModal(true)}>
                                <LinearGradient
                                    colors={['#FFF3E0', '#FFE0B2']}
                                    style={styles.locationGradient}
                                >
                                    <Ionicons name="map" size={24} color="#FF6B35" />
                                    <View style={styles.locationTextContainer}>
                                        <Text style={styles.locationTitle}>Delivery Location</Text>
                                        <Text style={styles.locationValue} numberOfLines={1}>
                                            {deliveryLocation ? deliveryLocation.address : 'Select on Map'}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={20} color="#FF6B35" />
                                </LinearGradient>
                            </TouchableOpacity>

                            {deliveryLocation && (
                                <View style={styles.deliveryDetails}>
                                    <Text style={styles.deliveryDetailText}>Distance: {distance.toFixed(1)} km</Text>
                                    <Text style={styles.deliveryDetailText}>Est. Fee: GH₵{getDeliveryFee().toFixed(2)}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    {items.map((item) => (
                        <View key={item.menuItem.id} style={styles.orderItem}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.itemName}>
                                    {item.quantity}x {item.menuItem.name}
                                </Text>
                                {item.selectedOptions && item.selectedOptions.length > 0 && (
                                    <Text style={styles.optionsText}>
                                        + {item.selectedOptions.join(', ')}
                                    </Text>
                                )}
                            </View>
                            <Text style={styles.itemPrice}>
                                GH₵{(Number(item.menuItem.price) * item.quantity).toFixed(2)}
                            </Text>
                        </View>
                    ))}

                    {deliveryType === 'DELIVERY' && distance > 0 && (
                        <View style={styles.feeRow}>
                            <Text style={styles.feeLabel}>Delivery Fee</Text>
                            <Text style={styles.feeAmount}>GH₵{getDeliveryFee().toFixed(2)}</Text>
                        </View>
                    )}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total To Pay</Text>
                        <Text style={styles.totalAmount}>GH₵{(getTotal() + getDeliveryFee()).toFixed(2)}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <Text style={styles.sectionSubtitle}>Select how you want to pay</Text>

                    <View style={styles.paymentMethods}>
                        <ScaleButton
                            style={[
                                styles.paymentButton,
                                paymentMethod === 'CASH' && styles.paymentButtonActive,
                            ]}
                            onPress={() => setPaymentMethod('CASH')}
                        >
                            <Text style={styles.paymentButtonIcon}>💵</Text>
                            <Text
                                style={[
                                    styles.paymentButtonText,
                                    paymentMethod === 'CASH' && styles.paymentButtonTextActive,
                                ]}
                            >
                                Cash / Counter
                            </Text>
                        </ScaleButton>
                        <ScaleButton
                            style={[
                                styles.paymentButton,
                                paymentMethod === 'MOMO' && styles.paymentButtonActive,
                            ]}
                            onPress={() => setPaymentMethod('MOMO')}
                        >
                            <Text style={styles.paymentButtonIcon}>📱</Text>
                            <Text
                                style={[
                                    styles.paymentButtonText,
                                    paymentMethod === 'MOMO' && styles.paymentButtonTextActive,
                                ]}
                            >
                                Mobile Money
                            </Text>
                        </ScaleButton>
                        <ScaleButton
                            style={[
                                styles.paymentButton,
                                paymentMethod === 'CARD' && styles.paymentButtonActive,
                            ]}
                            onPress={() => setPaymentMethod('CARD')}
                        >
                            <Text style={styles.paymentButtonIcon}>💳</Text>
                            <Text
                                style={[
                                    styles.paymentButtonText,
                                    paymentMethod === 'CARD' && styles.paymentButtonTextActive,
                                ]}
                            >
                                Card
                            </Text>
                        </ScaleButton>
                    </View>

                    {paymentMethod === 'MOMO' && (
                        <Animatable.View animation="fadeIn" style={styles.phoneInputContainer}>
                            <Text style={styles.inputLabel}>MoMo Number</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0541234567"
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                                keyboardType="phone-pad"
                            />
                        </Animatable.View>
                    )}
                </View>

                <ScaleButton
                    style={[styles.placeOrderButton, loading && styles.buttonDisabled]}
                    onPress={handlePlaceOrder}
                    disabled={loading}
                >
                    <LinearGradient
                        colors={['#FF6B35', '#FF8C61']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.buttonGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.placeOrderButtonText}>
                                {paymentMethod === 'CASH' ? 'Place Order & Pay at Counter' : 'Pay Now'}
                            </Text>
                        )}
                    </LinearGradient>
                </ScaleButton>
            </Animatable.View>

            <PaymentWebView
                visible={showPaymentModal}
                paymentUrl={paymentUrl}
                onClose={handlePaymentClose}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentClose}
            />

            <LocationPickerModal
                visible={showLocationModal}
                onClose={() => setShowLocationModal(false)}
                onSelectLocation={handleSelectLocation}
                vendorLat={RESTAURANT_COORDS.lat}
                vendorLng={RESTAURANT_COORDS.lng}
                restaurantName={restaurantName}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        padding: 20,
        paddingTop: 60,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    content: {
        padding: 20,
        marginTop: -20,
    },
    section: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#999',
        marginBottom: 16,
    },
    // Toggle Styles
    toggleContainer: { flexDirection: 'row', backgroundColor: '#f0f0f0', borderRadius: 12, padding: 4, marginBottom: 16 },
    toggleButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
    toggleActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
    toggleText: { color: '#666', fontWeight: '600' },
    toggleTextActive: { color: '#FF6B35' },

    // Location Styles
    locationContainer: { marginTop: 8 },
    locationButton: { marginBottom: 12 },
    locationGradient: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12 },
    locationTextContainer: { flex: 1, marginLeft: 12 },
    locationTitle: { fontSize: 12, color: '#FF9800', fontWeight: 'bold' },
    locationValue: { fontSize: 15, color: '#333', fontWeight: '600' },
    deliveryDetails: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
    deliveryDetailText: { fontSize: 13, color: '#666' },

    orderItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    itemName: {
        fontSize: 16,
        color: '#333',
        fontWeight: '500',
    },
    optionsText: {
        fontSize: 13,
        color: '#888',
        marginTop: 2,
    },
    itemPrice: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    // Fee Styles
    feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 4 },
    feeLabel: { fontSize: 15, color: '#666' },
    feeAmount: { fontSize: 15, color: '#333', fontWeight: 'bold' },

    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 16,
        marginTop: 4,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0'
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    totalAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    paymentMethods: {
        gap: 12,
        marginBottom: 10,
    },
    paymentButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#f0f0f0',
        backgroundColor: '#fff',
    },
    paymentButtonActive: {
        borderColor: '#FF6B35',
        backgroundColor: '#FFF5F2',
    },
    paymentButtonIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    paymentButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '500',
    },
    paymentButtonTextActive: {
        color: '#FF6B35',
        fontWeight: 'bold',
    },
    phoneInputContainer: {
        marginTop: 10,
    },
    inputLabel: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    placeOrderButton: {
        marginTop: 10,
        marginBottom: 60,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 8,
    },
    buttonGradient: {
        padding: 20,
        alignItems: 'center',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    placeOrderButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
