import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatusBadgeProps {
    status: string;
    color?: string;
}

export default function StatusBadge({ status, color }: StatusBadgeProps) {
    const getStatusConfig = () => {
        switch (status) {
            case 'COMPLETED':
            case 'PAID':
            case 'SETTLED':
            case 'ACTIVE':
                return { bg: '#4CAF5020', text: '#4CAF50', label: status };
            case 'PENDING':
                return { bg: '#FFC10720', text: '#FFC107', label: status };
            case 'FAILED':
            case 'SUSPENDED':
                return { bg: '#F4433620', text: '#F44336', label: status };
            default:
                return { bg: '#6C7A8920', text: '#6C7A89', label: status };
        }
    };

    const config = getStatusConfig();
    const finalColor = color || config.text;
    const finalBg = color ? `${color}20` : config.bg;

    return (
        <View style={[styles.badge, { backgroundColor: finalBg }]}>
            <View style={[styles.dot, { backgroundColor: finalColor }]} />
            <Text style={[styles.text, { color: finalColor }]}>{config.label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 6,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    text: {
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
