import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { reportService, DashboardStats } from '../services/reportService';

const { width } = Dimensions.get('window');

export default function OwnerDashboardScreen({ navigation }: any) {
    const { user, logout } = useAuth();
    const [stats, setStats] = React.useState<DashboardStats | null>(null);

    useFocusEffect(
        React.useCallback(() => {
            loadStats();
        }, [])
    );

    const loadStats = async () => {
        try {
            const data = await reportService.getDashboardStats();
            setStats(data);
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', style: 'destructive', onPress: logout }
            ]
        );
    };

    const QuickActionCard = ({ title, subtitle, icon, color, onPress, delay }: any) => (
        <Animatable.View
            animation="fadeInUp"
            delay={delay}
            duration={800}
            style={styles.gridItemContainer}
        >
            <TouchableOpacity style={styles.gridItem} onPress={onPress} activeOpacity={0.7}>
                <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
                    <Ionicons name={icon} size={28} color={color} />
                </View>
                <Text style={styles.gridTitle}>{title}</Text>
                <Text style={styles.gridSubtitle}>{subtitle}</Text>
                <View style={styles.arrowContainer}>
                    <Ionicons name="arrow-forward" size={16} color="#ccc" />
                </View>
            </TouchableOpacity>
        </Animatable.View>
    );

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header Section */}
            <LinearGradient
                colors={['#FF6B35', '#FF8E53']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <Animatable.View animation="fadeInDown" duration={800} style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Good Afternoon,</Text>
                        <Text style={styles.name}>{user?.name?.split(' ')[0] || 'Partner'}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={24} color="#fff" />
                    </TouchableOpacity>
                </Animatable.View>

                {/* Quick Stats Row (Placeholder) */}
                <Animatable.View animation="fadeIn" delay={400} style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Today's Orders</Text>
                        <Text style={styles.statValue}>{stats ? stats.todaysOrders : '--'}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Revenue</Text>
                        <Text style={styles.statValue}>{stats ? `₵${stats.todaysRevenue.toFixed(2)}` : '₵--'}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Active</Text>
                        <Text style={styles.statValue}>
                            {stats
                                ? (stats.statusBreakdown || [])
                                    .filter(s => ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(s.status))
                                    .reduce((acc, curr) => acc + curr.count, 0)
                                : '--'}
                        </Text>
                    </View>
                </Animatable.View>
            </LinearGradient>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Card: Live Queue */}
                <Animatable.View animation="zoomIn" duration={600} delay={200}>
                    <TouchableOpacity
                        style={styles.heroCard}
                        onPress={() => navigation.navigate('VendorQueue')}
                        activeOpacity={0.9}
                    >
                        <LinearGradient
                            colors={['#1a1a1a', '#333']}
                            style={styles.heroGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.heroHeader}>
                                <View style={styles.liveBadge}>
                                    <View style={styles.liveDot} />
                                    <Text style={styles.liveText}>LIVE</Text>
                                </View>
                                <Ionicons name="notifications-outline" size={24} color="#fff" />
                            </View>

                            <Text style={styles.heroTitle}>Kitchen Display System</Text>
                            <Text style={styles.heroSubtitle}>Manage incoming orders and tickets in real-time</Text>

                            <View style={styles.heroFooter}>
                                <Text style={styles.openButton}>Open Queue</Text>
                                <Ionicons name="arrow-forward-circle" size={28} color="#4CAF50" />
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animatable.View>

                <Text style={styles.sectionTitle}>Management</Text>

                <View style={styles.gridContainer}>
                    <QuickActionCard
                        title="Restaurants"
                        subtitle="Manage profiles"
                        icon="restaurant"
                        color="#FF6B35"
                        onPress={() => navigation.navigate('MyRestaurants')}
                        delay={300}
                    />
                    <QuickActionCard
                        title="Menu Items"
                        subtitle="Update items"
                        icon="fast-food"
                        color="#2196F3"
                        onPress={() => navigation.navigate('MyRestaurants')} // Workflow: Select Rest -> Edit Menu
                        delay={400}
                    />
                    <QuickActionCard
                        title="Sales Data"
                        subtitle="View reports & revenue"
                        icon="stats-chart"
                        color="#9C27B0"
                        onPress={() => navigation.navigate('Analytics')}
                        delay={500}
                    />
                    <QuickActionCard
                        title="Settings"
                        subtitle="App preferences"
                        icon="settings-sharp"
                        color="#607D8B"
                        onPress={() => Alert.alert('Coming Soon', 'Settings panel is under construction.')}
                        delay={600}
                    />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    greeting: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        marginBottom: 4,
    },
    name: {
        fontSize: 26,
        fontWeight: '800',
        color: '#fff',
    },
    logoutButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 15,
        padding: 15,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statDivider: {
        width: 1,
        height: 20,
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    statLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        flex: 1,
        marginTop: -20, // Overlap slightly with header
        paddingHorizontal: 20,
    },
    scrollContent: {
        paddingTop: 10,
        paddingBottom: 30,
    },
    heroCard: {
        marginBottom: 30,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    heroGradient: {
        padding: 24,
        borderRadius: 20,
    },
    heroHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(76, 175, 80, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#4CAF50',
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#4CAF50',
        marginRight: 6,
    },
    liveText: {
        color: '#4CAF50',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    heroTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 6,
    },
    heroSubtitle: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 20,
    },
    heroFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    openButton: {
        color: '#4CAF50',
        fontWeight: 'bold',
        fontSize: 14,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        marginLeft: 4,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    gridItemContainer: {
        width: (width - 55) / 2, // calculate exact width for 2 columns with spacing
        marginBottom: 15,
    },
    gridItem: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        height: 140,
        justifyContent: 'space-between',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    gridTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#222',
        marginBottom: 2,
    },
    gridSubtitle: {
        fontSize: 11,
        color: '#888',
    },
    arrowContainer: {
        position: 'absolute',
        top: 16,
        right: 16,
    }
});
