import React, { useState } from 'react';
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

export default function CheckoutScreen({ navigation }: any) {
    const { items, getTotal, clearCart } = useCart();
    const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'MOMO' | 'CARD'>('CASH');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentUrl, setPaymentUrl] = useState('');
    const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
    const [currentTicketCode, setCurrentTicketCode] = useState<string>('');

    const handlePlaceOrder = async () => {
        if (paymentMethod === 'MOMO' && !phoneNumber) {
            Alert.alert('Error', 'Please enter your phone number for Mobile Money payment');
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

            console.log('Sending order request:', { restaurantId, items: orderItems, paymentMethod });
            const result = await orderService.create(
                restaurantId,
                orderItems,
                paymentMethod,
                phoneNumber || undefined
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
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total To Pay</Text>
                        <Text style={styles.totalAmount}>GH₵{getTotal().toFixed(2)}</Text>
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
        marginBottom: 4,
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#999',
        marginBottom: 16,
    },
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
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 16,
        marginTop: 4,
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
        marginBottom: 40,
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
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    closeButton: {
        padding: 8,
    },
    closeButtonText: {
        color: '#FF6B35',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
