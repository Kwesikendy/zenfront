import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function TestNotificationsScreen() {
    const scheduleLocalNotification = async () => {
        try {
            // Request permissions first
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Please enable notifications in settings');
                return;
            }

            // Schedule a local notification
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "🍕 Order Ready!",
                    body: 'Your order #1234 is ready for pickup at Zenran Restaurant',
                    data: { orderId: '1234', status: 'ready' },
                    sound: true,
                },
                trigger: 2, // Trigger after 2 seconds
            });

            Alert.alert('Success', 'Notification will appear in 2 seconds!');
        } catch (error) {
            console.error('Error scheduling notification:', error);
            Alert.alert('Error', 'Failed to schedule notification');
        }
    };

    const scheduleImmediateNotification = async () => {
        try {
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Please enable notifications in settings');
                return;
            }

            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "✅ Order Confirmed",
                    body: 'Your order has been confirmed and is being prepared',
                    data: { orderId: '5678', status: 'confirmed' },
                },
                trigger: null, // Immediate
            });
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Test Notifications</Text>
            <Text style={styles.subtitle}>
                Local notifications work in Expo Go!{'\n'}
                (Remote push notifications require a development build)
            </Text>

            <TouchableOpacity
                style={styles.button}
                onPress={scheduleLocalNotification}
            >
                <Text style={styles.buttonText}>
                    📬 Schedule Notification (2s delay)
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={scheduleImmediateNotification}
            >
                <Text style={styles.buttonText}>
                    ⚡ Send Immediate Notification
                </Text>
            </TouchableOpacity>

            <View style={styles.infoBox}>
                <Text style={styles.infoTitle}>ℹ️ What This Tests:</Text>
                <Text style={styles.infoText}>
                    • Notification permissions{'\n'}
                    • Notification UI appearance{'\n'}
                    • Sound and vibration{'\n'}
                    • Notification tap handling{'\n'}
                    • Data payload delivery
                </Text>
            </View>

            <View style={styles.warningBox}>
                <Text style={styles.warningTitle}>⚠️ Limitations:</Text>
                <Text style={styles.warningText}>
                    Remote push notifications from your backend won't work in Expo Go.
                    You'll need a development build for full testing.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 30,
        lineHeight: 20,
    },
    button: {
        backgroundColor: '#FF6B6B',
        padding: 18,
        borderRadius: 12,
        marginBottom: 15,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    infoBox: {
        backgroundColor: '#E3F2FD',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#2196F3',
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1976D2',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#424242',
        lineHeight: 22,
    },
    warningBox: {
        backgroundColor: '#FFF3E0',
        padding: 15,
        borderRadius: 10,
        marginTop: 15,
        borderLeftWidth: 4,
        borderLeftColor: '#FF9800',
    },
    warningTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#F57C00',
        marginBottom: 8,
    },
    warningText: {
        fontSize: 14,
        color: '#424242',
        lineHeight: 20,
    },
});
