import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    TextInput,
    Modal,
    Keyboard,
    TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { adminService, Vendor } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';

export default function AdminVendorsScreen() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [settleModalVisible, setSettleModalVisible] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
    const [settlementRef, setSettlementRef] = useState('');
    const [settleLoading, setSettleLoading] = useState(false);
    const navigation = useNavigation();

    const loadVendors = async (pageNum: number, shouldRefresh = false) => {
        if (loading && !shouldRefresh) return;

        try {
            const response = await adminService.getVendors(pageNum, 20, { search: searchQuery });
            if (shouldRefresh) {
                setVendors(response.vendors);
            } else {
                setVendors(prev => [...prev, ...response.vendors]);
            }
            setHasMore(pageNum < response.pages);
        } catch (error) {
            console.error('Failed to load vendors:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadVendors(1, true);
    }, [searchQuery]);

    const onRefresh = () => {
        setRefreshing(true);
        setPage(1);
        loadVendors(1, true);
    };

    const loadMore = () => {
        if (hasMore && !loading) {
            const nextPage = page + 1;
            setPage(nextPage);
            loadVendors(nextPage);
        }
    };

    const handleToggleStatus = (vendor: Vendor) => {
        const action = vendor.isSuspended ? 'activate' : 'suspend';
        Alert.alert(
            `Confirm ${action}`,
            `Are you sure you want to ${action} ${vendor.storeName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    style: vendor.isSuspended ? 'default' : 'destructive',
                    onPress: async () => {
                        try {
                            if (vendor.isSuspended) {
                                await adminService.activateVendor(vendor.id);
                            } else {
                                await adminService.suspendVendor(vendor.id);
                            }
                            // Refresh list
                            onRefresh();
                        } catch (error: any) {
                            Alert.alert('Error', error.response?.data?.error || 'Action failed');
                        }
                    }
                }
            ]
        );
    };

    const openSettleModal = (vendor: Vendor) => {
        setSelectedVendor(vendor);
        setSettlementRef('');
        setSettleModalVisible(true);
    };

    const handleSettle = async () => {
        if (!selectedVendor || !settlementRef) {
            Alert.alert('Error', 'Please enter a reference ID');
            return;
        }

        setSettleLoading(true);
        try {
            await adminService.settlePayout(selectedVendor.id, selectedVendor.pendingPayout, settlementRef);
            Alert.alert('Success', 'Payout settled successfully');
            setSettleModalVisible(false);
            onRefresh();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Settlement failed');
        } finally {
            setSettleLoading(false);
        }
    };

    const renderVendorItem = ({ item }: { item: Vendor }) => (
        <LinearGradient
            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
            style={styles.card}
        >
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="store" size={24} color="#FFD700" />
                </View>
                <View style={styles.cardInfo}>
                    <Text style={styles.storeName}>{item.storeName}</Text>
                    <Text style={styles.ownerName}>{item.name}</Text>
                </View>
                <StatusBadge
                    status={item.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                    color={item.isSuspended ? '#F44336' : '#4CAF50'}
                />
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Total Sales</Text>
                    <Text style={styles.statValue}>₵{item.totalSales.toLocaleString()}</Text>
                </View>
                <View style={[styles.statItem, styles.statBorder]}>
                    <Text style={styles.statLabel}>Pending Payout</Text>
                    <Text style={styles.statValue}>₵{item.pendingPayout.toLocaleString()}</Text>
                </View>
            </View>

            {item.pendingPayout > 0 && (
                <TouchableOpacity
                    style={styles.settleButton}
                    onPress={() => openSettleModal(item)}
                >
                    <Text style={styles.settleButtonText}>Settle Balance (₵{item.pendingPayout.toLocaleString()})</Text>
                </TouchableOpacity>
            )}

            <TouchableOpacity
                style={[styles.actionButton, item.isSuspended ? styles.activateButton : styles.suspendButton]}
                onPress={() => handleToggleStatus(item)}
            >
                <Text style={styles.actionButtonText}>
                    {item.isSuspended ? 'Activate Account' : 'Suspend Account'}
                </Text>
            </TouchableOpacity>
        </LinearGradient>
    );

    return (
        <LinearGradient colors={['#0A0E27', '#1A1F3A']} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Vendors</Text>
            </View>

            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search vendors..."
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            <FlatList
                data={vendors}
                renderItem={renderVendorItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing}
                onRefresh={onRefresh}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No vendors found</Text>
                        </View>
                    ) : null
                }
            />

            <Modal
                transparent
                visible={settleModalVisible}
                animationType="fade"
                onRequestClose={() => setSettleModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={styles.modalOverlay}>
                        <LinearGradient colors={['#1A1F3A', '#0A0E27']} style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Settle Payout</Text>
                            <Text style={styles.modalSubtitle}>
                                Paying: <Text style={styles.highlightText}>₵{selectedVendor?.pendingPayout.toLocaleString()}</Text>
                            </Text>

                            <Text style={styles.inputLabel}>Transaction Reference</Text>
                            <TextInput
                                style={styles.modalInput}
                                placeholder="e.g. Momo ID: 123456789"
                                placeholderTextColor="#666"
                                value={settlementRef}
                                onChangeText={setSettlementRef}
                            />

                            <View style={styles.modalActions}>
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={() => setSettleModalVisible(false)}
                                >
                                    <Text style={styles.cancelButtonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.confirmButton}
                                    onPress={handleSettle}
                                    disabled={settleLoading}
                                >
                                    {settleLoading ? (
                                        <ActivityIndicator color="#000" size="small" />
                                    ) : (
                                        <Text style={styles.confirmButtonText}>Confirm Payment</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </LinearGradient>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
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
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        margin: 20,
        marginTop: 0,
        borderRadius: 12,
        paddingHorizontal: 16,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        height: 50,
        color: '#FFFFFF',
        fontSize: 16,
    },
    listContent: {
        padding: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardInfo: {
        flex: 1,
    },
    storeName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    ownerName: {
        fontSize: 12,
        color: '#8E9AAF',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        marginBottom: 12,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statBorder: {
        borderLeftWidth: 1,
        borderLeftColor: 'rgba(255, 255, 255, 0.05)',
    },
    statLabel: {
        fontSize: 11,
        color: '#8E9AAF',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    actionButton: {
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    suspendButton: {
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
    },
    activateButton: {
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
    },
    actionButtonText: {
        fontWeight: '600',
        fontSize: 13,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyText: {
        color: '#8E9AAF',
        fontSize: 16,
    },
    settleButton: {
        backgroundColor: 'rgba(0, 217, 255, 0.15)',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(0, 217, 255, 0.3)',
    },
    settleButtonText: {
        color: '#00D9FF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        padding: 24,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 16,
        color: '#8E9AAF',
        marginBottom: 24,
    },
    highlightText: {
        color: '#00D9FF',
        fontWeight: 'bold',
    },
    inputLabel: {
        color: '#8E9AAF',
        fontSize: 14,
        marginBottom: 8,
    },
    modalInput: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        padding: 16,
        color: '#fff',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        marginBottom: 24,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.05)',
        alignItems: 'center',
    },
    cancelButtonText: {
        color: '#fff',
        fontWeight: '600',
    },
    confirmButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: '#00D9FF',
        alignItems: 'center',
    },
    confirmButtonText: {
        color: '#0A0E27',
        fontWeight: 'bold',
    },
});
