import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    Alert,
    Image,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { menuService } from '../services/restaurantService';
import ScaleButton from '../components/ScaleButton';

export default function AddMenuItemScreen({ route, navigation }: any) {
    const { menuId, restaurantId } = route.params;
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    const [qty, setQty] = useState('100');
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Options (Toppings) State
    const [options, setOptions] = useState<{ name: string; price: number }[]>([]);
    const [optionName, setOptionName] = useState('');
    const [optionPrice, setOptionPrice] = useState('');

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
            Alert.alert('Permission Required', 'Permission to access camera roll is required!');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const addOption = () => {
        if (!optionName.trim() || !optionPrice.trim()) {
            Alert.alert('Invalid Option', 'Please enter both name and price for the topping.');
            return;
        }
        const numericPrice = parseFloat(optionPrice);
        if (isNaN(numericPrice)) {
            Alert.alert('Invalid Price', 'Price must be a number.');
            return;
        }

        setOptions([...options, { name: optionName, price: numericPrice }]);
        setOptionName('');
        setOptionPrice('');
    };

    const removeOption = (index: number) => {
        const newOptions = [...options];
        newOptions.splice(index, 1);
        setOptions(newOptions);
    };

    const handleCreate = async () => {
        if (!name.trim() || !price.trim()) {
            Alert.alert('Missing Info', 'Please provide at least a name and price.');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('menuId', menuId);
            formData.append('name', name);
            formData.append('price', price);
            formData.append('qty', qty);
            formData.append('description', description);

            // Add Options
            if (options.length > 0) {
                formData.append('options', JSON.stringify(options));
            }

            if (image) {
                const type = image.split('.').pop() === 'png' ? 'image/png' : 'image/jpeg';
                const filename = image.split('/').pop() || 'photo.jpg';

                // @ts-ignore
                formData.append('image', {
                    uri: Platform.OS === 'android' ? image : image.replace('file://', ''),
                    name: filename,
                    type,
                });
            }

            await menuService.addMenuItem(formData);
            Alert.alert('Success', 'Item added to menu! 🍱', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error('Add item error:', error);
            Alert.alert('Error', 'Failed to add item. Check your inputs.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.title}>New Menu Item</Text>
                <Text style={styles.subtitle}>Add a delicious dish</Text>
            </View>

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.previewImage} />
                ) : (
                    <View style={styles.placeholder}>
                        <Ionicons name="camera" size={40} color="#ccc" />
                        <Text style={styles.placeholderText}>Tap to add photo</Text>
                    </View>
                )}
            </TouchableOpacity>

            <View style={styles.form}>
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Item Name *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Waakye Special"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Price (GH₵) *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 50.00"
                        value={price}
                        onChangeText={setPrice}
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Daily Quantity (Stock)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. 100"
                        value={qty}
                        onChangeText={setQty}
                        keyboardType="numeric"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Descrbe the dish..."
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Options/Toppings Section */}
                <View style={styles.optionsSection}>
                    <Text style={styles.sectionTitle}>Extras / Toppings</Text>
                    <Text style={styles.sectionSubtitle}>Add optional items (e.g. Egg, Wele)</Text>

                    <View style={styles.optionInputRow}>
                        <TextInput
                            style={[styles.input, styles.optionNameInput]}
                            placeholder="Name (e.g. Egg)"
                            value={optionName}
                            onChangeText={setOptionName}
                        />
                        <TextInput
                            style={[styles.input, styles.optionPriceInput]}
                            placeholder="Price"
                            value={optionPrice}
                            onChangeText={setOptionPrice}
                            keyboardType="numeric"
                        />
                        <TouchableOpacity style={styles.addOptionButton} onPress={addOption}>
                            <Ionicons name="add" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {options.map((opt, index) => (
                        <View key={index} style={styles.optionItem}>
                            <Text style={styles.optionText}>{opt.name} (+GH₵{opt.price.toFixed(2)})</Text>
                            <TouchableOpacity onPress={() => removeOption(index)}>
                                <Ionicons name="close-circle" size={20} color="#ff4444" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>

                <ScaleButton
                    style={styles.createButton}
                    onPress={handleCreate}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Add Item</Text>
                    )}
                </ScaleButton>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        padding: 20,
    },
    header: {
        marginTop: 20,
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginTop: 5,
    },
    imagePicker: {
        width: '100%',
        height: 200,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#eee',
        borderStyle: 'dashed',
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#999',
        marginTop: 8,
        fontWeight: '600',
    },
    form: {
        flex: 1,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#f9f9f9',
        borderRadius: 12,
        padding: 15,
        fontSize: 16,
        color: '#333',
        borderWidth: 1,
        borderColor: '#eee',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    optionsSection: {
        marginTop: 10,
        marginBottom: 20,
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#eed',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    sectionSubtitle: {
        fontSize: 12,
        color: '#999',
        marginBottom: 12,
    },
    optionInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    optionNameInput: {
        flex: 2,
        marginRight: 10,
    },
    optionPriceInput: {
        flex: 1,
        marginRight: 10,
    },
    addOptionButton: {
        backgroundColor: '#FF6B35',
        width: 44,
        height: 44,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 8,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#eee',
    },
    optionText: {
        fontSize: 14,
        color: '#333',
    },
    createButton: {
        backgroundColor: '#FF6B35',
        padding: 18,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 40,
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
