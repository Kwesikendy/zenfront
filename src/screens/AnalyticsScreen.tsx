import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions, TouchableOpacity, FlatList } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { reportService, DashboardStats } from '../services/reportService';
import ScaleButton from '../components/ScaleButton';

const { width } = Dimensions.get('window');

type Tab = 'OVERVIEW' | 'FINANCE' | 'CUSTOMERS';

export default function AnalyticsScreen() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>('OVERVIEW');

    const loadStats = async () => {
        try {
            const data = await reportService.getDashboardStats();
            setStats(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        loadStats();
    };

    const StatCard = ({ title, value, icon, gradient, delay, subtext, fullWidth }: any) => (
        <Animatable.View animation="fadeInUp" delay={delay} duration={600} style={[styles.cardContainer, fullWidth && styles.fullWidthCard]}>
            <LinearGradient
                colors={gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.iconCircle}>
                        <Ionicons name={icon} size={24} color="#fff" />
                    </View>
                    <Text style={styles.cardTitle}>{title}</Text>
                </View>
                <Text style={styles.cardValue}>{value}</Text>
                {subtext && <Text style={styles.cardSubtext}>{subtext}</Text>}
            </LinearGradient>
        </Animatable.View>
    );

    const CustomerItem = ({ item, index }: any) => (
        <Animatable.View animation="fadeInUp" delay={index * 100} style={styles.customerItem}>
            <View style={styles.customerAvatar}>
                <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{item.name}</Text>
                <Text style={styles.customerDate}>Last ordered {new Date(item.lastOrderDate).toLocaleDateString()}</Text>
            </View>
            <View style={styles.customerAction}>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
        </Animatable.View>
    );

    const TopItem = ({ item, index }: any) => (
        <View style={styles.topItem}>
            <View style={styles.topItemRank}>
                <Text style={styles.rankText}>#{index + 1}</Text>
            </View>
            <View style={styles.topItemInfo}>
                <Text style={styles.topItemName}>{item.name}</Text>
                <Text style={styles.topItemDetail}>{item.qty} sold</Text>
            </View>
            <Text style={styles.topItemRevenue}>₵{item.revenue.toFixed(2)}</Text>
        </View>
    );

    const renderTabs = () => (
        <View style={styles.tabContainer}>
            {['OVERVIEW', 'FINANCE', 'CUSTOMERS'].map((tab) => (
                <TouchableOpacity
                    key={tab}
                    style={[styles.tab, activeTab === tab && styles.activeTab]}
                    onPress={() => setActiveTab(tab as Tab)}
                >
                    <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                        {tab.charAt(0) + tab.slice(1).toLowerCase()}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderContent = () => {
        if (!stats) return null;

        switch (activeTab) {
            case 'OVERVIEW':
                return (
                    <>
                        <View style={styles.grid}>
                            <StatCard
                                title="Today's Revenue"
                                value={`₵${stats.todaysRevenue.toFixed(2)}`}
                                subtext={`${stats.todaysOrders} orders today`}
                                icon="stats-chart"
                                gradient={['#FF6B35', '#FF8C61']}
                                delay={100}
                                fullWidth
                            />
                            <StatCard
                                title="Total Revenue"
                                value={`₵${stats.totalRevenue.toFixed(2)}`}
                                icon="cash-outline"
                                gradient={['#4CAF50', '#66BB6A']}
                                delay={200}
                            />
                            <StatCard
                                title="Total Orders"
                                value={stats.totalOrders}
                                icon="receipt-outline"
                                gradient={['#2196F3', '#42A5F5']}
                                delay={300}
                            />
                        </View>

                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Top Selling Items</Text>
                        </View>
                        <View style={styles.listCard}>
                            {stats.topItems?.length > 0 ? (
                                stats.topItems.map((item, index) => <TopItem key={item.id} item={item} index={index} />)
                            ) : (
                                <Text style={styles.emptyText}>No sales data yet.</Text>
                            )}
                        </View>
                    </>
                );

            case 'FINANCE':
                return (
                    <>
                        <StatCard
                            title="Balance Due"
                            value={`₵${(stats.balanceDue || 0).toFixed(2)}`}
                            subtext="Pending Payout"
                            icon="wallet"
                            gradient={['#673AB7', '#9575CD']}
                            delay={100}
                            fullWidth
                        />

                        <View style={styles.grid}>
                            <StatCard
                                title="Total Earnings"
                                value={`₵${(stats.totalEarnings || 0).toFixed(2)}`}
                                icon="trending-up"
                                gradient={['#009688', '#4DB6AC']}
                                delay={200}
                            />
                            <StatCard
                                title="Paid Out"
                                value={`₵${(stats.totalPaidOut || 0).toFixed(2)}`}
                                icon="checkmark-circle-outline"
                                gradient={['#607D8B', '#90A4AE']}
                                delay={300}
                            />
                        </View>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Status Breakdown</Text>
                        </View>
                        <View style={styles.listCard}>
                            {stats.statusBreakdown.map((item) => (
                                <View key={item.status} style={styles.breakdownRow}>
                                    <Text style={styles.breakdownLabel}>{item.status}</Text>
                                    <Text style={styles.breakdownValue}>{item.count}</Text>
                                </View>
                            ))}
                        </View>
                    </>
                );

            case 'CUSTOMERS':
                return (
                    <>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Customers</Text>
                        </View>
                        <View style={styles.listCard}>
                            {stats.recentCustomers?.length > 0 ? (
                                stats.recentCustomers.map((c, i) => <CustomerItem key={c.id} item={c} index={i} />)
                            ) : (
                                <Text style={styles.emptyText}>No recent customers.</Text>
                            )}
                        </View>
                    </>
                );
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" />}
        >
            <Text style={styles.headerTitle}>Analytics</Text>
            {renderTabs()}
            {renderContent()}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    content: { padding: 20 },
    headerTitle: { fontSize: 32, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 20 },

    // Tabs
    tabContainer: { flexDirection: 'row', marginBottom: 24, backgroundColor: '#eee', borderRadius: 12, padding: 4 },
    tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
    activeTab: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
    tabText: { fontWeight: '600', color: '#666' },
    activeTabText: { color: '#FF6B35' },

    // Cards
    grid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 16 },
    cardContainer: { width: (width - 50) / 2, marginBottom: 16 },
    fullWidthCard: { width: '100%' },
    card: { padding: 16, borderRadius: 20, height: 140, justifyContent: 'space-between' },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    iconCircle: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
    cardTitle: { color: '#fff', fontSize: 13, fontWeight: '600', flex: 1 },
    cardValue: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
    cardSubtext: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 4 },

    // Lists
    sectionHeader: { marginBottom: 12, marginTop: 8 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    listCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 20 },

    // Items
    topItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    topItemRank: { width: 30, height: 30, backgroundColor: '#FFF3E0', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    rankText: { color: '#FF9800', fontWeight: 'bold' },
    topItemInfo: { flex: 1 },
    topItemName: { fontSize: 15, fontWeight: '600', color: '#333' },
    topItemDetail: { fontSize: 13, color: '#888' },
    topItemRevenue: { fontSize: 15, fontWeight: 'bold', color: '#4CAF50' },

    customerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    customerAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E0F7FA', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    avatarText: { fontSize: 18, fontWeight: 'bold', color: '#00BCD4' },
    customerInfo: { flex: 1 },
    customerName: { fontSize: 15, fontWeight: '600', color: '#333' },
    customerDate: { fontSize: 12, color: '#888' },
    customerAction: { marginLeft: 10 },

    breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    breakdownLabel: { fontSize: 15, color: '#555' },
    breakdownValue: { fontSize: 15, fontWeight: 'bold', color: '#333' },
    emptyText: { textAlign: 'center', color: '#999', padding: 20 },
});
