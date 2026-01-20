import React, { useEffect, useRef } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

interface NotificationModalProps {
    visible: boolean;
    title: string;
    message: string;
    icon?: string;
    type?: 'success' | 'info' | 'warning' | 'error';
    onClose: () => void;
    onAction?: () => void;
    actionText?: string;
    autoDismiss?: boolean;
    dismissDelay?: number;
}

export default function NotificationModal({
    visible,
    title,
    message,
    icon = '🔔',
    type = 'info',
    onClose,
    onAction,
    actionText = 'View',
    autoDismiss = true,
    dismissDelay = 5000,
}: NotificationModalProps) {
    const slideAnim = useRef(new Animated.Value(-100)).current;

    useEffect(() => {
        if (visible) {
            // Slide in
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 50,
                friction: 7,
            }).start();

            // Auto dismiss
            if (autoDismiss) {
                const timer = setTimeout(() => {
                    handleClose();
                }, dismissDelay);
                return () => clearTimeout(timer);
            }
        } else {
            // Slide out
            Animated.timing(slideAnim, {
                toValue: -100,
                duration: 300,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    const handleClose = () => {
        Animated.timing(slideAnim, {
            toValue: -100,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            onClose();
        });
    };

    const getColors = (): [string, string] => {
        switch (type) {
            case 'success':
                return ['#10B981', '#059669'];
            case 'warning':
                return ['#F59E0B', '#D97706'];
            case 'error':
                return ['#EF4444', '#DC2626'];
            default:
                return ['#FF6B35', '#FF8C61'];
        }
    };

    if (!visible) return null;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={handleClose}
                />
                <Animated.View
                    style={[
                        styles.container,
                        {
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    <LinearGradient
                        colors={getColors()}
                        style={styles.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.content}>
                            <View style={styles.header}>
                                <View style={styles.iconContainer}>
                                    <Animatable.Text
                                        animation="pulse"
                                        iterationCount="infinite"
                                        duration={1500}
                                        style={styles.icon}
                                    >
                                        {icon}
                                    </Animatable.Text>
                                </View>
                                <TouchableOpacity
                                    onPress={handleClose}
                                    style={styles.closeButton}
                                >
                                    <Ionicons name="close" size={24} color="#fff" />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.title}>{title}</Text>
                            <Text style={styles.message}>{message}</Text>

                            {onAction && (
                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => {
                                        onAction();
                                        handleClose();
                                    }}
                                >
                                    <Text style={styles.actionText}>{actionText}</Text>
                                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                                </TouchableOpacity>
                            )}
                        </View>
                    </LinearGradient>
                </Animated.View>
            </View>
        </Modal>
    );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    container: {
        width: width - 40,
        marginTop: 60,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    gradient: {
        padding: 20,
    },
    content: {
        alignItems: 'center',
    },
    header: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: {
        fontSize: 32,
    },
    closeButton: {
        padding: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.95,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 20,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12,
        gap: 8,
    },
    actionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
