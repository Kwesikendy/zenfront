import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { MenuItem, MenuItemOption } from '../types';

interface OptionsModalProps {
    visible: boolean;
    item: MenuItem | null;
    onClose: () => void;
    onConfirm: (selectedOptions: string[]) => void;
}

export default function OptionsModal({
    visible,
    item,
    onClose,
    onConfirm,
}: OptionsModalProps) {
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

    const toggleOption = (optionId: string) => {
        setSelectedOptions((prev) =>
            prev.includes(optionId)
                ? prev.filter((id) => id !== optionId)
                : [...prev, optionId]
        );
    };

    const handleConfirm = () => {
        onConfirm(selectedOptions);
        setSelectedOptions([]);
        onClose();
    };

    const calculateTotal = () => {
        if (!item) return 0;
        const optionsTotal = selectedOptions.reduce((sum, optId) => {
            const option = item.options?.find((o) => o.id === optId);
            return sum + (option ? Number(option.price) : 0);
        }, 0);
        return Number(item.price) + optionsTotal;
    };

    if (!item) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{item.name}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.closeButton}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.content}>
                        {item.options && item.options.length > 0 ? (
                            <>
                                <Text style={styles.subtitle}>Select your extras:</Text>
                                {item.options.map((option) => (
                                    <TouchableOpacity
                                        key={option.id}
                                        style={[
                                            styles.optionItem,
                                            selectedOptions.includes(option.id) && styles.optionItemSelected,
                                        ]}
                                        onPress={() => toggleOption(option.id)}
                                    >
                                        <View style={styles.optionInfo}>
                                            <Text style={styles.optionName}>{option.name}</Text>
                                            <Text style={styles.optionPrice}>
                                                +GH₵{Number(option.price).toFixed(2)}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.checkbox,
                                                selectedOptions.includes(option.id) && styles.checkboxSelected,
                                            ]}
                                        >
                                            {selectedOptions.includes(option.id) && (
                                                <Text style={styles.checkmark}>✓</Text>
                                            )}
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </>
                        ) : (
                            <Text style={styles.noOptions}>No extras available</Text>
                        )}
                    </ScrollView>

                    <View style={styles.footer}>
                        <View style={styles.totalContainer}>
                            <Text style={styles.totalLabel}>Total:</Text>
                            <Text style={styles.totalAmount}>
                                GH₵{calculateTotal().toFixed(2)}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.addButton} onPress={handleConfirm}>
                            <Text style={styles.addButtonText}>Add to Cart</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    closeButton: {
        fontSize: 24,
        color: '#999',
        padding: 5,
    },
    content: {
        padding: 20,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 15,
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#eee',
        marginBottom: 10,
    },
    optionItemSelected: {
        borderColor: '#FF6B35',
        backgroundColor: '#FFF5F2',
    },
    optionInfo: {
        flex: 1,
    },
    optionName: {
        fontSize: 16,
        color: '#333',
        marginBottom: 4,
    },
    optionPrice: {
        fontSize: 14,
        color: '#FF6B35',
        fontWeight: '500',
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#ddd',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxSelected: {
        backgroundColor: '#FF6B35',
        borderColor: '#FF6B35',
    },
    checkmark: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    noOptions: {
        textAlign: 'center',
        color: '#999',
        fontSize: 14,
        padding: 20,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    totalAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FF6B35',
    },
    addButton: {
        backgroundColor: '#FF6B35',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
