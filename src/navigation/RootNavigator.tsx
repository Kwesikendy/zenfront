import React from 'react';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

// Import screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import RestaurantListScreen from '../screens/RestaurantListScreen';
import RestaurantDetailScreen from '../screens/RestaurantDetailScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import OwnerDashboardScreen from '../screens/OwnerDashboardScreen';
import VendorQueueScreen from '../screens/VendorQueueScreen';
import MyRestaurantsScreen from '../screens/MyRestaurantsScreen';
import CreateRestaurantScreen from '../screens/CreateRestaurantScreen';
import ManageRestaurantScreen from '../screens/ManageRestaurantScreen';
import ManageMenuScreen from '../screens/ManageMenuScreen';
import MenuDetailScreen from '../screens/MenuDetailScreen';
import AddMenuItemScreen from '../screens/AddMenuItemScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SendPackageScreen from '../screens/SendPackageScreen';
import DeliveryHistoryScreen from '../screens/DeliveryHistoryScreen';
import DeliveryTrackingScreen from '../screens/DeliveryTrackingScreen';
import LocationPickerScreen from '../screens/LocationPickerScreen';
import AdminNavigator from './AdminNavigator';

export const navigationRef = createNavigationContainerRef();

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function CustomerTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#FF6B35',
                tabBarInactiveTintColor: '#999',
                tabBarStyle: {
                    height: 100,
                    paddingBottom: 40,
                    paddingTop: 8,
                    borderTopWidth: 0,
                    elevation: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginBottom: 4,
                },
            }}
        >
            <Tab.Screen
                name="Restaurants"
                component={RestaurantListScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="restaurant" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Cart"
                component={CartScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="cart" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Delivery"
                component={DeliveryHistoryScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="cube" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Orders"
                component={OrderHistoryScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="receipt" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

function OwnerTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#FF6B35',
                tabBarInactiveTintColor: '#999',
                tabBarStyle: {
                    height: 100,
                    paddingBottom: 40,
                    paddingTop: 8,
                    borderTopWidth: 0,
                    elevation: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginBottom: 4,
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={OwnerDashboardScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="grid" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Orders"
                component={OrderHistoryScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="receipt" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

function AuthStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </Stack.Navigator>
    );
}

// Wrapper component to handle the conditional rendering safely
function HomeScreen() {
    const { user } = useAuth();
    return user?.role === 'OWNER' ? <OwnerTabs /> : <CustomerTabs />;
}

function MainStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            <Stack.Screen name="VendorQueue" component={VendorQueueScreen} options={{ headerShown: false }} />
            <Stack.Screen name="MyRestaurants" component={MyRestaurantsScreen} options={{ title: 'My Restaurants' }} />
            <Stack.Screen name="CreateRestaurant" component={CreateRestaurantScreen} options={{ title: 'Create Restaurant' }} />
            <Stack.Screen name="ManageRestaurant" component={ManageRestaurantScreen} options={{ title: 'Manage Restaurant' }} />
            <Stack.Screen name="ManageMenu" component={ManageMenuScreen} options={{ title: 'Manage Menu' }} />
            <Stack.Screen name="MenuDetail" component={MenuDetailScreen} options={{ title: 'Menu Items' }} />
            <Stack.Screen name="AddMenuItem" component={AddMenuItemScreen} options={{ title: 'Add Item' }} />
            <Stack.Screen name="Analytics" component={AnalyticsScreen} options={{ title: 'Analytics' }} />
            <Stack.Screen name="SendPackage" component={SendPackageScreen} options={{ title: 'Send Package' }} />
            <Stack.Screen name="DeliveryTracking" component={DeliveryTrackingScreen} options={{ title: 'Track Delivery' }} />
            <Stack.Screen name="LocationPicker" component={LocationPickerScreen} options={{ title: 'Pick Location', headerShown: false }} />
        </Stack.Navigator>
    );
}

export default function RootNavigator() {
    const { user, loading } = useAuth();

    if (loading) {
        return null; // Or a loading screen
    }

    return (
        <NavigationContainer ref={navigationRef}>
            {user ? (
                user.role === 'ADMIN' ? <AdminNavigator /> : <MainStack />
            ) : (
                <AuthStack />
            )}
        </NavigationContainer>
    );
}
