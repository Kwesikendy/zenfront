import React from 'react';
import {
    View,
    Modal,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    SafeAreaView,
} from 'react-native';
import { WebView, WebViewNavigation } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

interface PaymentWebViewProps {
    visible: boolean;
    paymentUrl: string;
    onClose: () => void;
    onSuccess: () => void;
    onError?: () => void;
}

export default function PaymentWebView({
    visible,
    paymentUrl,
    onClose,
    onSuccess,
    onError,
}: PaymentWebViewProps) {

    const handleNavigationChange = (navState: WebViewNavigation) => {
        const { url } = navState;

        // Check if Paystack redirected to our callback URL
        if (url.includes('/payment/callback')) {
            // Check for success indicators
            if (url.includes('trxref=') || url.includes('reference=')) {
                onSuccess();
            }
        }

        // Handle zenran:// deep link (if callback does redirect)
        if (url.startsWith('zenran://')) {
            if (url.includes('payment-success')) {
                onSuccess();
            } else if (url.includes('payment-failed')) {
                onError?.();
            }
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}
            presentationStyle="pageSheet"
        >
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Complete Payment</Text>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={28} color="#333" />
                    </TouchableOpacity>
                </View>

                <View style={styles.infoBar}>
                    <Ionicons name="lock-closed" size={14} color="#4CAF50" />
                    <Text style={styles.infoText}>Secured by Paystack</Text>
                </View>

                <WebView
                    source={{ uri: paymentUrl }}
                    style={styles.webview}
                    onNavigationStateChange={handleNavigationChange}
                    onShouldStartLoadWithRequest={(request) => {
                        // Intercept zenran:// links
                        if (request.url.startsWith('zenran://')) {
                            if (request.url.includes('payment-success')) {
                                onSuccess();
                            } else {
                                onError?.();
                            }
                            return false; // Don't try to load zenran:// in webview
                        }
                        return true;
                    }}
                    startInLoadingState={true}
                    renderLoading={() => (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#FF6B35" />
                            <Text style={styles.loadingText}>Loading payment page...</Text>
                        </View>
                    )}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    sharedCookiesEnabled={true}
                />
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    closeButton: {
        padding: 4,
    },
    infoBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        backgroundColor: '#E8F5E9',
        gap: 6,
    },
    infoText: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '500',
    },
    webview: {
        flex: 1,
    },
    loadingContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    loadingText: {
        marginTop: 16,
        color: '#666',
        fontSize: 14,
    },
});
