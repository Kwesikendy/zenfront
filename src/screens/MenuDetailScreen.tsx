import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { menuService } from '../services/restaurantService';
import { Menu, MenuItem } from '../types';
import ScaleButton from '../components/ScaleButton';
import { API_URL } from '../services/config';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';

export default function MenuDetailScreen({ route, navigation }: any) {
    const { menuId, title, restaurantId } = route.params;
    const [menu, setMenu] = useState<Menu | null>(null);
    const [loading, setLoading] = useState(true);

    const loadMenu = async () => {
        try {
            // Note: Currently we fetch ALL menus for a restaurant. 
            // Ideally we'd have getMenuById, but we can filter from getByRestaurant for now.
            const menus = await menuService.getByRestaurant(restaurantId);
            const foundMenu = menus.find(m => m.id === menuId);
            setMenu(foundMenu || null);
        } catch (error) {
            console.error('Failed to load menu:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadMenu();
        }, [])
    );

    const renderItem = ({ item }: { item: MenuItem }) => (
        <View style={styles.itemCard}>
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
                <Text style={styles.itemPrice}>GH₵{Number(item.price).toFixed(2)}</Text>
            </View>
            <View style={styles.itemImageContainer}>
                {/* 200x200 is sufficient for list items */}
                {getOptimizedImageUrl(item.imageUrl, 200, 200) ? (
                    <Image
                        source={{ uri: getOptimizedImageUrl(item.imageUrl, 200, 200)! }}
                        style={styles.itemImage}
                    />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="fast-food-outline" size={24} color="#ccc" />
                    </View>
                )}
            </View>
            {/* Edit Button (Placeholder) */}
            <ScaleButton style={styles.editButton} onPress={() => alert('Edit/Delete coming soon!')}>
                <Ionicons name="pencil" size={16} color="#666" />
            </ScaleButton>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>Add items to this category</Text>
            </View>

            <FlatList
                data={menu?.items || []}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
                removeClippedSubviews={true}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="pizza-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No items yet.</Text>
                        <Text style={styles.emptySubtext}>Tap + to add your first dish!</Text>
                    </View>
                }
            />

            <ScaleButton
                style={styles.fab}
                onPress={() => navigation.navigate('AddMenuItem', { menuId, restaurantId })}
            >
                <Ionicons name="add" size={32} color="#fff" />
            </ScaleButton>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 50,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    list: {
        padding: 15,
    },
    itemCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        position: 'relative',
    },
    itemInfo: {
        flex: 1,
        paddingRight: 10,
    },
    itemName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    itemDescription: {
        fontSize: 12,
        color: '#666',
        marginBottom: 8,
    },
    itemPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    itemImageContainer: {
        width: 70,
        height: 70,
        borderRadius: 8,
        overflow: 'hidden',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    editButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#f5f5f5',
        padding: 6,
        borderRadius: 15,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#999',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#ccc',
        marginTop: 8,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FF6B35',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
});
