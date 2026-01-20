import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
    Image,
    Alert,
    Animated,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { menuService } from '../services/restaurantService';
import { useCart } from '../contexts/CartContext';
import { Menu, MenuItem } from '../types';
import { API_URL } from '../services/config';
import OptionsModal from '../components/OptionsModal';
import ScaleButton from '../components/ScaleButton';
import SuccessModal from '../components/SuccessModal';

const { width } = Dimensions.get('window');

export default function RestaurantDetailScreen({ route, navigation }: any) {
    const { restaurantId } = route.params;
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [successVisible, setSuccessVisible] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
    const { addItem, getItemCount } = useCart();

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

    const showSuccess = (itemName: string) => {
        setSuccessMessage(`${itemName} added to your cart! 🛒`);
        setSuccessVisible(true);
    };

    const handleAddToCart = (item: MenuItem) => {
        if (item.qty === 0) {
            Alert.alert('Out of Stock', 'This item is currently unavailable');
            return;
        }

        if (item.options && item.options.length > 0) {
            setSelectedItem(item);
            setModalVisible(true);
        } else {
            addItem(item, 1, [], restaurantId);
            showSuccess(item.name);
        }
    };

    const handleConfirmOptions = (selectedOptions: string[]) => {
        if (selectedItem) {
            addItem(selectedItem, 1, selectedOptions, restaurantId);
            showSuccess(selectedItem.name);
        }
    };

    const renderMenuItem = (item: MenuItem, index: number) => (
        <Animatable.View
            key={item.id}
            animation="fadeInUp"
            delay={index * 100}
            duration={600}
            useNativeDriver
        >
            <ScaleButton
                style={styles.menuItem}
                onPress={() => handleAddToCart(item)}
            >
                <View style={styles.itemImageContainer}>
                    {item.imageUrl ? (
                        <Image
                            source={{ uri: `${API_URL}/${item.imageUrl}` }}
                            style={styles.itemImage}
                        />
                    ) : (
                        <LinearGradient
                            colors={['#FF6B35', '#FF8C61']}
                            style={styles.itemImagePlaceholder}
                        >
                            <MaterialCommunityIcons name="food" size={40} color="#fff" />
                        </LinearGradient>
                    )}
                    {item.qty === 0 && (
                        <View style={styles.outOfStockOverlay}>
                            <Text style={styles.outOfStockText}>SOLD OUT</Text>
                        </View>
                    )}
                </View>

                <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {item.description && (
                        <Text style={styles.itemDescription} numberOfLines={2}>
                            {item.description}
                        </Text>
                    )}

                    <View style={styles.itemFooter}>
                        <View style={styles.priceContainer}>
                            <Text style={styles.currency}>GH₵</Text>
                            <Text style={styles.itemPrice}>{Number(item.price).toFixed(2)}</Text>
                        </View>

                        {item.options && item.options.length > 0 && (
                            <View style={styles.customizeBadge}>
                                <Ionicons name="options-outline" size={14} color="#FF6B35" />
                                <Text style={styles.customizeText}>Customizable</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.stockInfo}>
                        {item.qty > 0 ? (
                            <>
                                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                                <Text style={styles.inStock}>{item.qty} available</Text>
                            </>
                        ) : (
                            <>
                                <Ionicons name="close-circle" size={16} color="#f44336" />
                                <Text style={styles.outOfStock}>Out of stock</Text>
                            </>
                        )}
                    </View>
                </View>

                <ScaleButton
                    style={[styles.addButton, item.qty === 0 && styles.addButtonDisabled]}
                    onPress={() => handleAddToCart(item)}
                    disabled={item.qty === 0}
                >
                    <Ionicons name="add" size={24} color="#fff" />
                </ScaleButton>
            </ScaleButton>
        </Animatable.View>
    );

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
                <Text style={styles.loadingText}>Loading menu...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <LinearGradient
                    colors={['#FF6B35', '#FF8C61']}
                    style={styles.headerGradient}
                >
                    <Animatable.View animation="fadeInDown" duration={800}>
                        <MaterialCommunityIcons name="silverware-fork-knife" size={48} color="#fff" />
                        <Text style={styles.headerTitle}>Our Menu</Text>
                        <Text style={styles.headerSubtitle}>Delicious food awaits you</Text>
                    </Animatable.View>
                </LinearGradient>

                {menus.length === 0 ? (
                    <Animatable.View animation="fadeIn" style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="food-off" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No menu items available</Text>
                    </Animatable.View>
                ) : (
                    menus.map((menu) => (
                        <View key={menu.id} style={styles.menuSection}>
                            <Animatable.View animation="fadeInLeft" duration={600}>
                                <Text style={styles.menuTitle}>{menu.title}</Text>
                            </Animatable.View>
                            {menu.items?.map((item, index) => renderMenuItem(item, index))}
                        </View>
                    ))
                )}
            </ScrollView>

            {getItemCount() > 0 && (
                <Animatable.View animation="bounceIn" duration={600}>
                    <ScaleButton
                        style={styles.cartButton}
                        onPress={() => {
                            navigation.goBack();
                            setTimeout(() => {
                                navigation.navigate('Home', { screen: 'Cart' });
                            }, 100);
                        }}
                    >
                        <LinearGradient
                            colors={['#FF6B35', '#FF8C61']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.cartGradient}
                        >
                            <View style={styles.cartContent}>
                                <View style={styles.cartBadge}>
                                    <Text style={styles.cartBadgeText}>{getItemCount()}</Text>
                                </View>
                                <Text style={styles.cartButtonText}>View Cart</Text>
                                <Ionicons name="cart" size={24} color="#fff" />
                            </View>
                        </LinearGradient>
                    </ScaleButton>
                </Animatable.View>
            )}

            <OptionsModal
                visible={modalVisible}
                item={selectedItem}
                onClose={() => setModalVisible(false)}
                onConfirm={handleConfirmOptions}
            />

            <SuccessModal
                visible={successVisible}
                message={successMessage}
                onClose={() => setSuccessVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#666',
    },
    scrollView: {
        flex: 1,
    },
    headerGradient: {
        padding: 40,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 12,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.9,
        marginTop: 4,
    },
    menuSection: {
        marginTop: 20,
    },
    menuTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    menuItem: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 20,
        flexDirection: 'row',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    itemImageContainer: {
        width: 120,
        height: 120,
        position: 'relative',
    },
    itemImage: {
        width: '100%',
        height: '100%',
    },
    itemImagePlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    outOfStockOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    outOfStockText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    itemInfo: {
        flex: 1,
        padding: 12,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    itemDescription: {
        fontSize: 13,
        color: '#666',
        marginBottom: 8,
        lineHeight: 18,
    },
    itemFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    currency: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FF6B35',
    },
    itemPrice: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FF6B35',
        marginLeft: 2,
    },
    customizeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF5E6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    customizeText: {
        fontSize: 11,
        color: '#FF6B35',
        fontWeight: '600',
        marginLeft: 4,
    },
    stockInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inStock: {
        fontSize: 12,
        color: '#4CAF50',
        marginLeft: 4,
        fontWeight: '500',
    },
    outOfStock: {
        fontSize: 12,
        color: '#f44336',
        marginLeft: 4,
        fontWeight: '500',
    },
    addButton: {
        width: 48,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FF6B35',
    },
    addButtonDisabled: {
        backgroundColor: '#ccc',
    },
    cartButton: {
        margin: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    cartGradient: {
        padding: 18,
    },
    cartContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cartBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cartBadgeText: {
        color: '#FF6B35',
        fontSize: 14,
        fontWeight: 'bold',
    },
    cartButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginRight: 12,
    },
    emptyContainer: {
        padding: 60,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 16,
    },
});
