
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    RefreshControl,
    Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { adminService } from '../services/adminService';

export default function AdminUsersScreen() {
    const [users, setUsers] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadUsers = async () => {
        try {
            const data = await adminService.getUsers();
            setUsers(data);
        } catch (error) {
            console.error('Failed to load users:', error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadUsers();
        }, [])
    );

    const handleBanToggle = async (user: any) => {
        const action = user.isBanned ? 'Unban' : 'Ban';
        Alert.alert(
            `${action} User?`,
            `Are you sure you want to ${action.toLowerCase()} ${user.name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: action,
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const result = await adminService.toggleBan(user.id);
                            setUsers(prev => prev.map(u =>
                                u.id === user.id ? { ...u, isBanned: result.isBanned } : u
                            ));
                            Alert.alert('Success', `User ${action.toLowerCase()}ned.`);
                        } catch (error) {
                            Alert.alert('Error', 'Failed to update user status');
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.userInfo}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name?.[0]?.toUpperCase() || 'U'}</Text>
                </View>
                <View>
                    <Text style={styles.name}>
                        {item.name || 'Unknown User'}
                        {item.role === 'ADMIN' && <Text style={{ color: '#FFD700' }}> (Admin)</Text>}
                    </Text>
                    <Text style={styles.email}>{item.email}</Text>
                    <Text style={styles.role}>{item.role}</Text>
                </View>
            </View>

            {item.role !== 'ADMIN' && (
                <TouchableOpacity
                    style={[styles.banButton, item.isBanned && styles.unbanButton]}
                    onPress={() => handleBanToggle(item)}
                >
                    <MaterialCommunityIcons
                        name={item.isBanned ? 'lock-open-variant' : 'gavel'}
                        size={20}
                        color="#fff"
                    />
                    <Text style={styles.banText}>{item.isBanned ? 'Unban' : 'Ban'}</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.header}>User Management</Text>
            <FlatList
                data={users}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={loadUsers} tintColor="#FFD700" />
                }
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFD700',
        padding: 20,
        paddingTop: Platform.OS === 'android' ? 50 : 20,
        backgroundColor: '#000',
    },
    list: {
        padding: 20,
    },
    card: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 15,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    avatarText: {
        color: '#FFD700',
        fontWeight: 'bold',
        fontSize: 18,
    },
    name: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    email: {
        color: '#888',
        fontSize: 12,
    },
    role: {
        color: '#666',
        fontSize: 10,
        marginTop: 2,
    },
    banButton: {
        backgroundColor: '#D32F2F', // Red
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    unbanButton: {
        backgroundColor: '#388E3C', // Green
    },
    banText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
});
