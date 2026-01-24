import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    TouchableOpacity,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { adminService } from '../services/adminService';
import { useAuth } from '../contexts/AuthContext';
import StatCard from '../components/StatCard';

export default function AdminDashboardScreen() {
    const [financeData, setFinanceData] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);
    const { logout } = useAuth();
    const navigation = useNavigation();

    const loadData = async () => {
        try {
            const data = await adminService.getFinanceOverview();
            setFinanceData(data);
        } catch (error: any) {
            console.error('Failed to load finance data:', error);
            if (error.response?.status === 403 || error.response?.status === 401) {
                alert('Session expired. Please log in again.');
                logout();
            }
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    if (!financeData) {
        return (
            <View style={styles.container}>
                <LinearGradient colors={['#0A0E27', '#1A1F3A']} style={styles.loadingContainer}>
                    <MaterialCommunityIcons name="loading" size={40} color="#00D9FF" />
                    <Text style={styles.loadingText}>Loading Dashboard...</Text>
                </LinearGradient>
            </View>
        );
    }

    return (
        <LinearGradient colors={['#0A0E27', '#1A1F3A']} style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00D9FF" />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Super Admin</Text>
                        <Text style={styles.subtitle}>Financial Operations Center</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                        <MaterialCommunityIcons name="logout" size={24} color="#F44336" />
                    </TouchableOpacity>
                </View>

                {/* Today's Performance */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>TODAY'S PERFORMANCE</Text>
                    <View style={styles.grid}>
                        <StatCard
                            title="Total Revenue"
                            value={`₵${financeData.today.revenue.toLocaleString()}`}
                            icon="cash-multiple"
                            color="#00D9FF"
                            subtitle={`${financeData.today.orders} orders`}
                        />
                        <StatCard
                            title="Paystack"
                            value={`₵${financeData.today.paystack.toLocaleString()}`}
                            icon="credit-card"
                            color="#FFD700"
                        />
                        <StatCard
                            title="Cash"
                            value={`₵${financeData.today.cash.toLocaleString()}`}
                            icon="wallet"
                            color="#4CAF50"
                        />
                    </View>
                </View>

                {/* Paystack Settlement Tracking */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>PAYSTACK SETTLEMENT</Text>
                    <LinearGradient
                        colors={['rgba(255, 215, 0, 0.1)', 'rgba(255, 215, 0, 0.05)']}
                        style={styles.settlementCard}
                    >
                        <View style={styles.settlementRow}>
                            <View style={styles.settlementItem}>
                                <Text style={styles.settlementLabel}>Total Collected</Text>
                                <Text style={styles.settlementValue}>₵{financeData.paystack.totalCollected.toLocaleString()}</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.settlementItem}>
                                <Text style={styles.settlementLabel}>Settled</Text>
                                <Text style={[styles.settlementValue, { color: '#4CAF50' }]}>
                                    ₵{financeData.paystack.settled.toLocaleString()}
                                </Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.settlementItem}>
                                <Text style={styles.settlementLabel}>Pending</Text>
                                <Text style={[styles.settlementValue, { color: '#FFC107' }]}>
                                    ₵{financeData.paystack.pending.toLocaleString()}
                                </Text>
                            </View>
                        </View>
                    </LinearGradient>
                </View>

                {/* Vendor Payouts */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>VENDOR PAYOUTS</Text>
                    <LinearGradient
                        colors={['rgba(0, 217, 255, 0.1)', 'rgba(0, 217, 255, 0.05)']}
                        style={styles.payoutCard}
                    >
                        <View style={styles.payoutRow}>
                            <MaterialCommunityIcons name="account-cash" size={32} color="#00D9FF" />
                            <View style={styles.payoutInfo}>
                                <Text style={styles.payoutLabel}>Total Owed to Vendors</Text>
                                <Text style={styles.payoutValue}>₵{financeData.vendors.totalOwed.toLocaleString()}</Text>
                            </View>
                            <TouchableOpacity style={styles.payoutButton}>
                                <Text style={styles.payoutButtonText}>Process</Text>
                            </TouchableOpacity>
                        </View>
                    </LinearGradient>
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>QUICK ACTIONS</Text>
                    <View style={styles.actionsGrid}>
                        <TouchableOpacity
                            style={styles.actionCard}
                            onPress={() => (navigation as any).navigate('AdminTransactions')}
                        >
                            <LinearGradient colors={['#00D9FF20', '#00D9FF10']} style={styles.actionGradient}>
                                <MaterialCommunityIcons name="receipt-text" size={28} color="#00D9FF" />
                                <Text style={styles.actionText}>Transactions</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionCard}
                            onPress={() => (navigation as any).navigate('AdminVendors')}
                        >
                            <LinearGradient colors={['#FFD70020', '#FFD70010']} style={styles.actionGradient}>
                                <MaterialCommunityIcons name="store" size={28} color="#FFD700" />
                                <Text style={styles.actionText}>Vendors</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionCard}
                            onPress={() => (navigation as any).navigate('AdminVerification')}
                        >
                            <LinearGradient colors={['#FF980020', '#FF980010']} style={styles.actionGradient}>
                                <MaterialCommunityIcons name="store-clock-outline" size={28} color="#FF9800" />
                                <Text style={styles.actionText}>Verification</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionCard}>
                            <LinearGradient colors={['#F4433620', '#F4433610']} style={styles.actionGradient}>
                                <MaterialCommunityIcons name="history" size={28} color="#F44336" />
                                <Text style={styles.actionText}>Logs</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#8E9AAF',
        marginTop: 12,
        fontSize: 14,
    },
    scrollContent: {
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 50 : 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    greeting: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: 14,
        color: '#8E9AAF',
        marginTop: 4,
    },
    logoutButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#6C7A89',
        marginBottom: 12,
        letterSpacing: 1,
    },
    grid: {
        gap: 12,
    },
    settlementCard: {
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 215, 0, 0.2)',
    },
    settlementRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    settlementItem: {
        flex: 1,
        alignItems: 'center',
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 215, 0, 0.2)',
    },
    settlementLabel: {
        fontSize: 11,
        color: '#8E9AAF',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    settlementValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFD700',
    },
    payoutCard: {
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 217, 255, 0.2)',
    },
    payoutRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    payoutInfo: {
        flex: 1,
    },
    payoutLabel: {
        fontSize: 12,
        color: '#8E9AAF',
        marginBottom: 4,
    },
    payoutValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#00D9FF',
    },
    payoutButton: {
        backgroundColor: '#00D9FF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 12,
    },
    payoutButtonText: {
        color: '#0A0E27',
        fontWeight: 'bold',
        fontSize: 14,
    },
    actionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    actionCard: {
        width: '48%',
        aspectRatio: 1.5,
    },
    actionGradient: {
        flex: 1,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    actionText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
    },
});
