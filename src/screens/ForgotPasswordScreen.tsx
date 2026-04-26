import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import auth from '@react-native-firebase/auth';

export default function ForgotPasswordScreen({ navigation }: any) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSendReset = async () => {
        if (!email) {
            Alert.alert('Error', 'Please enter your email address');
            return;
        }
        setLoading(true);
        try {
            await auth().sendPasswordResetEmail(email.trim());
            setSent(true);
        } catch (error: any) {
            const msg = error.code === 'auth/user-not-found'
                ? 'No account found with this email'
                : error.code === 'auth/invalid-email'
                ? 'Invalid email address'
                : 'Failed to send reset link. Please try again.';
            Alert.alert('Error', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <LinearGradient colors={['#FF6B35', '#FF8C61']} style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <Animatable.View animation="fadeInDown" duration={1000} style={styles.logoContainer}>
                        <View style={styles.logoCircle}>
                            <Ionicons name="key-outline" size={64} color="#FF6B35" />
                        </View>
                        <Text style={styles.appName}>Zenran</Text>
                        <Text style={styles.tagline}>Reset Your Password</Text>
                    </Animatable.View>

                    <Animatable.View animation="fadeInUp" delay={300} duration={1000} style={styles.formContainer}>
                        {sent ? (
                            <>
                                <Ionicons name="mail-outline" size={64} color="#4CAF50" style={styles.sentIcon} />
                                <Text style={styles.sentTitle}>Check Your Email</Text>
                                <Text style={styles.sentText}>
                                    We've sent a password reset link to {email}. Please check your inbox and follow the instructions.
                                </Text>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => navigation.navigate('Login')}
                                >
                                    <Text style={styles.backButtonText}>Back to Login</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            <>
                                <Text style={styles.welcomeText}>Forgot Password?</Text>
                                <Text style={styles.subtitle}>
                                    Enter your email address and we'll send you a link to reset your password.
                                </Text>

                                <View style={styles.inputContainer}>
                                    <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Email"
                                        placeholderTextColor="#999"
                                        value={email}
                                        onChangeText={setEmail}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                    />
                                </View>

                                <TouchableOpacity
                                    style={styles.sendButton}
                                    onPress={handleSendReset}
                                    disabled={loading}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={['#FF6B35', '#FF8C61']}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.sendGradient}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color="#fff" />
                                        ) : (
                                            <Text style={styles.sendButtonText}>Send Reset Link</Text>
                                        )}
                                    </LinearGradient>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.backLink}
                                    onPress={() => navigation.navigate('Login')}
                                >
                                    <Ionicons name="arrow-back" size={16} color="#FF6B35" />
                                    <Text style={styles.backLinkText}>Back to Login</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </Animatable.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    keyboardView: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    appName: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 20,
    },
    tagline: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.9,
        marginTop: 8,
    },
    formContainer: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 12,
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 8,
        alignSelf: 'flex-start',
    },
    subtitle: {
        fontSize: 15,
        color: '#666',
        marginBottom: 30,
        alignSelf: 'flex-start',
        lineHeight: 22,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 15,
        paddingHorizontal: 15,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        width: '100%',
    },
    inputIcon: { marginRight: 10 },
    input: {
        flex: 1,
        paddingVertical: 15,
        fontSize: 16,
        color: '#333',
    },
    sendButton: {
        width: '100%',
        borderRadius: 15,
        overflow: 'hidden',
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    sendGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    sendButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    backLink: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 24,
        gap: 6,
    },
    backLinkText: {
        color: '#FF6B35',
        fontSize: 15,
        fontWeight: '600',
    },
    sentIcon: {
        marginBottom: 20,
    },
    sentTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    sentText: {
        fontSize: 15,
        color: '#666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: '#FF6B35',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 12,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
