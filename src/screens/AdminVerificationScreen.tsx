import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { adminService, Restaurant } from '../services/adminService';

export default function AdminVerificationScreen() {
    const [pendingRestaurants, setPendingRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const navigation = useNavigation();

    const loadData = async () => {
        try {
            const data = await adminService.getPendingRestaurants();
            setPendingRestaurants(data);
        } catch (error) {
            console.error('Failed to load pending restaurants:', error);
            Alert.alert('Error', 'Failed to load verification queue');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const handleVerify = (restaurant: Restaurant) => {
        Alert.alert(
            'Confirm Verification',
            `Approve ${restaurant.name} for the platform?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: async () => {
                        try {
                            await adminService.verifyRestaurant(restaurant.id);
                            Alert.alert('Success', 'Restaurant verified successfully');
                            loadData(); // Refresh list
                        } catch (error) {
                            Alert.alert('Error', 'Failed to verify restaurant');
                        }
                    }
                }
            ]
        );
    };

    const handleReject = (restaurant: Restaurant) => {
        Alert.prompt(
            'Reject Application',
            `Enter reason for rejecting ${restaurant.name}:`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async (reason) => {
                        if (!reason) return;
                        try {
                            await adminService.rejectRestaurant(restaurant.id, reason);
                            Alert.alert('Rejected', 'Restaurant application rejected');
                            loadData(); // Refresh list
                        } catch (error) {
                            Alert.alert('Error', 'Failed to reject restaurant');
                        }
                    }
                }
            ],
            'plain-text'
        );
    };

    const renderItem = ({ item }: { item: Restaurant }) => (
        <LinearGradient
            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
            style={styles.card}
        >
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="store-clock-outline" size={24} color="#FF9800" />
                </View>
                <View style={styles.cardInfo}>
                    <Text style={styles.restaurantName}>{item.name}</Text>
                    <Text style={styles.submittedDate}>Submitted: {new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>PENDING</Text>
                </View>
            </View>

            <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                    <Ionicons name="person-outline" size={14} color="#8E9AAF" />
                    <Text style={styles.detailText}>{item.owner?.name || 'Unknown Owner'}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Ionicons name="location-outline" size={14} color="#8E9AAF" />
                    <Text style={styles.detailText} numberOfLines={1}>{item.address}</Text>
                </View>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleReject(item)}
                >
                    <Text style={[styles.actionText, styles.rejectText]}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, styles.verifyButton]}
                    onPress={() => handleVerify(item)}
                >
                    <Text style={[styles.actionText, styles.verifyText]}>Verify</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );

    return (
        <LinearGradient colors={['#0A0E27', '#1A1F3A']} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Verification Queue</Text>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#00D9FF" />
                </View>
            ) : (
                <FlatList
                    data={pendingRestaurants}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <MaterialCommunityIcons name="check-decagram" size={64} color="rgba(255,255,255,0.1)" />
                            <Text style={styles.emptyText}>All caught up!</Text>
                            <Text style={styles.emptySubtext}>No pending verifications.</Text>
                        </View>
                    }
                />
            )}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 60,
    },
    backButton: {
        padding: 8,
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 152, 0, 0.3)', // Orange hint for pending
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardInfo: {
        flex: 1,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    submittedDate: {
        fontSize: 12,
        color: '#8E9AAF',
    },
    statusBadge: {
        backgroundColor: 'rgba(255, 152, 0, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        color: '#FF9800',
        fontSize: 10,
        fontWeight: 'bold',
    },
    detailsContainer: {
        gap: 8,
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detailText: {
        fontSize: 13,
        color: '#B0B8C3',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    verifyButton: {
        backgroundColor: '#4CAF50',
    },
    rejectButton: {
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        borderWidth: 1,
        borderColor: '#F44336',
    },
    actionText: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    verifyText: {
        color: '#FFFFFF',
    },
    rejectText: {
        color: '#F44336',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 16,
    },
    emptySubtext: {
        color: '#8E9AAF',
        fontSize: 14,
        marginTop: 8,
    },
});
