import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface StatCardProps {
    title: string;
    value: string | number;
    trend?: number;
    icon: any;
    color: string;
    subtitle?: string;
}

export default function StatCard({ title, value, trend, icon, color, subtitle }: StatCardProps) {
    return (
        <LinearGradient
            colors={['rgba(10, 14, 39, 0.8)', 'rgba(10, 14, 39, 0.95)']}
            style={styles.card}
        >
            <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
                <MaterialCommunityIcons name={icon} size={28} color={color} />
            </View>

            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                <View style={styles.valueRow}>
                    <Text style={[styles.value, { color }]}>{value}</Text>
                    {trend !== undefined && (
                        <View style={[styles.trendBadge, { backgroundColor: trend >= 0 ? '#4CAF5020' : '#F4433620' }]}>
                            <MaterialCommunityIcons
                                name={trend >= 0 ? 'trending-up' : 'trending-down'}
                                size={14}
                                color={trend >= 0 ? '#4CAF50' : '#F44336'}
                            />
                            <Text style={[styles.trendText, { color: trend >= 0 ? '#4CAF50' : '#F44336' }]}>
                                {Math.abs(trend)}%
                            </Text>
                        </View>
                    )}
                </View>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(0, 217, 255, 0.1)',
        shadowColor: '#00D9FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 13,
        color: '#8E9AAF',
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    valueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    value: {
        fontSize: 28,
        fontWeight: 'bold',
        marginRight: 8,
    },
    trendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    trendText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 11,
        color: '#6C7A89',
        marginTop: 4,
    },
});
