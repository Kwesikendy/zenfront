import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, Dimensions } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface SuccessModalProps {
    visible: boolean;
    message: string;
    onClose: () => void;
}

export default function SuccessModal({ visible, message, onClose }: SuccessModalProps) {
    useEffect(() => {
        if (visible) {
            const timer = setTimeout(() => {
                onClose();
            }, 2000); // Auto close after 2 seconds
            return () => clearTimeout(timer);
        }
    }, [visible, onClose]);

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} animationType="none">
            <View style={styles.overlay}>
                <Animatable.View
                    animation="bounceIn"
                    duration={600}
                    style={styles.container}
                >
                    <LinearGradient
                        colors={['#4CAF50', '#45a049']}
                        style={styles.iconContainer}
                    >
                        <Ionicons name="cart" size={40} color="#fff" />
                        <Animatable.View
                            animation="tada"
                            iterationCount="infinite"
                            style={styles.badge}
                        >
                            <Ionicons name="checkmark-circle" size={24} color="#fff" />
                        </Animatable.View>
                    </LinearGradient>

                    <Text style={styles.title}>Yum! 😋</Text>
                    <Text style={styles.message}>{message}</Text>

                </Animatable.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: 'white',
        width: width * 0.75,
        borderRadius: 25,
        padding: 30,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.25,
        shadowRadius: 10,
        elevation: 10,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: -5,
        right: -5,
        backgroundColor: '#FF6B35',
        borderRadius: 15,
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    message: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        lineHeight: 22,
    },
});
