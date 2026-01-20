import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { reportService, DashboardStats } from '../services/reportService';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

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

    const StatCard = ({ title, value, icon, gradient, delay, subtext }: any) => (
        <Animatable.View animation="fadeInUp" delay={delay} duration={600} style={styles.cardContainer}>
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

    const BreakdownItem = ({ label, value, color, delay }: any) => (
        <Animatable.View animation="fadeInLeft" delay={delay} style={styles.breakdownItem}>
            <View style={styles.breakdownLeft}>
                <View style={[styles.dot, { backgroundColor: color }]} />
                <Text style={styles.breakdownLabel}>{label}</Text>
            </View>
            <Text style={styles.breakdownValue}>{value}</Text>
        </Animatable.View>
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" />}
        >
            <Text style={styles.headerTitle}>Overview</Text>
            <Text style={styles.headerSubtitle}>Performance summary</Text>

            <View style={styles.grid}>
                <StatCard
                    title="Total Revenue"
                    value={stats ? `₵${stats.totalRevenue.toFixed(2)}` : '...'}
                    subtext={stats ? `Today: ₵${stats.todaysRevenue.toFixed(2)}` : ''}
                    icon="cash-outline"
                    gradient={['#4CAF50', '#66BB6A']}
                    delay={100}
                />
                <StatCard
                    title="Total Orders"
                    value={stats ? stats.totalOrders.toString() : '...'}
                    subtext={stats ? `Today: ${stats.todaysOrders}` : ''}
                    icon="receipt-outline"
                    gradient={['#FF9800', '#FFB74D']}
                    delay={200}
                />
            </View>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Order Status Breakdown</Text>
            </View>

            <View style={styles.breakdownCard}>
                {stats?.statusBreakdown && stats.statusBreakdown.length > 0 ? (
                    stats.statusBreakdown.map((item, index) => {
                        let color = '#999';
                        if (item.status === 'COMPLETED') color = '#4CAF50';
                        if (item.status === 'READY') color = '#2196F3';
                        if (item.status === 'PENDING') color = '#FF9800';
                        if (item.status === 'CANCELLED') color = '#F44336';

                        return (
                            <BreakdownItem
                                key={item.status}
                                label={item.status}
                                value={item.count}
                                color={color}
                                delay={300 + (index * 100)}
                            />
                        );
                    })
                ) : (
                    <Text style={styles.emptyText}>No data available</Text>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    content: {
        padding: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    grid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        marginBottom: 24,
    },
    cardContainer: {
        width: (width - 50) / 2,
        marginBottom: 16,
    },
    card: {
        padding: 16,
        borderRadius: 20,
        height: 140,
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    cardTitle: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        flex: 1,
    },
    cardValue: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    cardSubtext: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 11,
        marginTop: 4,
    },
    sectionHeader: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    breakdownCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    breakdownItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    breakdownLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 12,
    },
    breakdownLabel: {
        fontSize: 16,
        color: '#444',
        fontWeight: '500',
    },
    breakdownValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    emptyText: {
        textAlign: 'center',
        color: '#999',
        padding: 20,
    }
});
