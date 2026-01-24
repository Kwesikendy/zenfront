import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import RestaurantListScreen from '../screens/RestaurantListScreen';
import RestaurantDetailScreen from '../screens/RestaurantDetailScreen';

import AdminTransactionsScreen from '../screens/AdminTransactionsScreen';
import AdminVendorsScreen from '../screens/AdminVendorsScreen';
import AdminVerificationScreen from '../screens/AdminVerificationScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminTabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#000',
                    borderTopColor: '#FFD700',
                    borderTopWidth: 1,
                },
                tabBarActiveTintColor: '#FFD700',
                tabBarInactiveTintColor: '#666',
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={AdminDashboardScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="stats-chart" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Browse"
                component={RestaurantListScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="restaurant" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Users"
                component={AdminUsersScreen}
                options={{
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="people" size={size} color={color} />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}

export default function AdminNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminTabs" component={AdminTabNavigator} />
            <Stack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
            <Stack.Screen name="AdminTransactions" component={AdminTransactionsScreen} />
            <Stack.Screen name="AdminVendors" component={AdminVendorsScreen} />
            <Stack.Screen name="AdminVerification" component={AdminVerificationScreen} />
        </Stack.Navigator>
    );
}
