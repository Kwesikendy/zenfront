import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import ScaleButton from '../components/ScaleButton';

export default function ManageRestaurantScreen({ route, navigation }: any) {
    const { restaurantId, name } = route.params;

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name="storefront" size={40} color="#FF6B35" />
                </View>
                <Text style={styles.title}>{name}</Text>
                <Text style={styles.subtitle}>Restaurant Management</Text>
            </View>

            <View style={styles.grid}>
                <ScaleButton
                    style={styles.card}
                    onPress={() => navigation.navigate('ManageMenu', { restaurantId, name })}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
                        <MaterialCommunityIcons name="silverware-fork-knife" size={32} color="#4CAF50" />
                    </View>
                    <Text style={styles.cardTitle}>Manage Menu</Text>
                    <Text style={styles.cardSubtitle}>Add items & prices</Text>
                </ScaleButton>

                <ScaleButton
                    style={styles.card}
                    onPress={() => alert('Settings coming soon!')}
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
                        <Ionicons name="settings-sharp" size={30} color="#2196F3" />
                    </View>
                    <Text style={styles.cardTitle}>Settings</Text>
                    <Text style={styles.cardSubtitle}>Edit info & hours</Text>
                </ScaleButton>

                <ScaleButton
                    style={styles.card}
                    onPress={() => navigation.navigate('VendorQueue')} // Shortcut to queue
                >
                    <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
                        <MaterialCommunityIcons name="ticket-confirmation" size={32} color="#FF9800" />
                    </View>
                    <Text style={styles.cardTitle}>Live Queue</Text>
                    <Text style={styles.cardSubtitle}>View active orders</Text>
                </ScaleButton>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: '#fff',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 20,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#FFF5E6',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 5,
    },
    grid: {
        padding: 20,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    card: {
        width: '47%',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    iconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
        textAlign: 'center',
    },
    cardSubtitle: {
        fontSize: 12,
        color: '#999',
        textAlign: 'center',
    },
});
