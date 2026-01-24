import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { adminService, Transaction } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';

export default function AdminTransactionsScreen() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const navigation = useNavigation();

    const loadTransactions = async (pageNum: number, shouldRefresh = false) => {
        if (loading && !shouldRefresh) return;

        try {
            const response = await adminService.getTransactions(pageNum, 20, { search: searchQuery });
            if (shouldRefresh) {
                setTransactions(response.transactions); // Was response.data
            } else {
                setTransactions(prev => [...prev, ...response.transactions]);
            }
            setHasMore(pageNum < response.pages); // Was response.pagination.pages
        } catch (error) {
            console.error('Failed to load transactions:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadTransactions(1, true);
    }, [searchQuery]);

    const onRefresh = () => {
        setRefreshing(true);
        setPage(1);
        loadTransactions(1, true);
    };

    const loadMore = () => {
        if (hasMore && !loading) {
            const nextPage = page + 1;
            setPage(nextPage);
            loadTransactions(nextPage);
        }
    };

    const renderTransactionItem = ({ item }: { item: Transaction }) => (
        <LinearGradient
            colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
            style={styles.card}
        >
            <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons
                        name={item.type === 'ORDER_PAYMENT' ? 'cart' : 'cash-refund'}
                        size={24}
                        color="#00D9FF"
                    />
                </View>
                <View style={styles.cardInfo}>
                    <Text style={styles.amount}>₵{item.amount.toLocaleString()}</Text>
                    <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <StatusBadge status={item.status} />
            </View>

            <View style={styles.detailsContainer}>
                <Text style={styles.reference}>Ref: {item.reference}</Text>
                <Text style={styles.type}>{item.type.replace('_', ' ')}</Text>
            </View>
        </LinearGradient>
    );

    return (
        <LinearGradient colors={['#0A0E27', '#1A1F3A']} style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Transactions</Text>
            </View>

            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search reference..."
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            <FlatList
                data={transactions}
                renderItem={renderTransactionItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
                removeClippedSubviews={true}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={onRefresh}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No transactions found</Text>
                        </View>
                    ) : null
                }
            />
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
        marginBottom: 12,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0, 217, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cardInfo: {
        flex: 1,
    },
    amount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    date: {
        fontSize: 12,
        color: '#8E9AAF',
    },
    detailsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.05)',
        paddingTop: 12,
    },
    reference: {
        fontSize: 12,
        color: '#6C7A89',
        fontFamily: 'monospace',
    },
    type: {
        fontSize: 12,
        color: '#00D9FF',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 40,
    },
    emptyText: {
        color: '#8E9AAF',
        fontSize: 16,
    },
});
