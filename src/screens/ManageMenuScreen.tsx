import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Alert,
    TextInput,
    Modal,
    ActivityIndicator,
    TouchableOpacity, // Add this import
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { menuService } from '../services/restaurantService';
import { Menu } from '../types';
import ScaleButton from '../components/ScaleButton';

export default function ManageMenuScreen({ route, navigation }: any) {
    const { restaurantId } = route.params;
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [newMenuTitle, setNewMenuTitle] = useState('');
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        loadMenus();
    }, []);

    const loadMenus = async () => {
        try {
            const data = await menuService.getByRestaurant(restaurantId);
            setMenus(data);
        } catch (error) {
            console.error('Failed to load menus:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateMenu = async () => {
        if (!newMenuTitle.trim()) {
            Alert.alert('Error', 'Please enter a menu title (e.g., "Lunch Menu")');
            return;
        }

        setCreating(true);
        try {
            await menuService.createMenu(restaurantId, newMenuTitle);
            setNewMenuTitle('');
            setModalVisible(false);
            loadMenus(); // Refresh list
            Alert.alert('Success', 'Menu category created! Now add items to it.');
        } catch (error) {
            Alert.alert('Error', 'Failed to create menu.');
        } finally {
            setCreating(false);
        }
    };

    const renderMenu = ({ item }: { item: Menu }) => (
        <ScaleButton
            style={styles.card}
            onPress={() => navigation.navigate('MenuDetail', { menuId: item.id, title: item.title, restaurantId })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Ionicons name="chevron-forward" size={24} color="#ccc" />
            </View>
            <Text style={styles.itemCount}>
                {item.items?.length || 0} items
            </Text>
        </ScaleButton>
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
                <Text style={styles.title}>Menu Categories 📋</Text>
                <Text style={styles.subtitle}>Organize your food into sections</Text>
            </View>

            <FlatList
                data={menus}
                renderItem={renderMenu}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="book-open-page-variant" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No menus yet.</Text>
                        <Text style={styles.emptySubtext}>Create a category like "Drinks" or "Main Dishes".</Text>
                    </View>
                }
            />

            <ScaleButton
                style={styles.fab}
                onPress={() => setModalVisible(true)}
            >
                <Ionicons name="add" size={32} color="#fff" />
            </ScaleButton>

            {/* Create Menu Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Menu Category</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Breakfast, Lunch, Extras"
                            value={newMenuTitle}
                            onChangeText={setNewMenuTitle}
                            autoFocus
                        />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.createButton]}
                                onPress={handleCreateMenu}
                                disabled={creating}
                            >
                                <Text style={styles.createButtonText}>{creating ? 'Creating...' : 'Create'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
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
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    menuTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    itemCount: {
        color: '#888',
        fontSize: 14,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '80%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    input: {
        width: '100%',
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#eee',
    },
    modalButtons: {
        flexDirection: 'row',
        width: '100%',
        justifyContent: 'space-between',
    },
    modalButton: {
        flex: 1,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    cancelButton: {
        backgroundColor: '#eee',
    },
    createButton: {
        backgroundColor: '#FF6B35',
    },
    cancelButtonText: {
        color: '#666',
        fontWeight: '600',
    },
    createButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});
