import React, { useState, useEffect } from 'react';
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
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useAuth } from '../contexts/AuthContext';
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

export default function RegisterScreen({ navigation }: any) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<'USER' | 'OWNER'>('USER');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const { register, firebaseLogin } = useAuth();

    useEffect(() => {
        GoogleSignin.configure({
            webClientId: '534598717647-gg878a2if5rak6qu0eraf9thgc44odo4.apps.googleusercontent.com',
            offlineAccess: true,
        });
    }, []);

    const handleRegister = async () => {
        if (!name || !email || !password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const cred = await auth().createUserWithEmailAndPassword(email.trim(), password);
            await cred.user.updateProfile({ displayName: name });
            const idToken = await cred.user.getIdToken();
            await firebaseLogin(idToken, name, role);
        } catch (error: any) {
            const msg = error.code === 'auth/email-already-in-use'
                ? 'An account with this email already exists'
                : error.code === 'auth/invalid-email'
                ? 'Invalid email address'
                : error.code === 'auth/weak-password'
                ? 'Password is too weak'
                : `${error.code || ''} ${error.message || 'Registration failed'}`.trim();
            Alert.alert('Registration Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignUp = async () => {
        try {
            setGoogleLoading(true);
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            const signInResult = await GoogleSignin.signIn();
            const googleCredential = auth.GoogleAuthProvider.credential(signInResult.data?.idToken!);
            const cred = await auth().signInWithCredential(googleCredential);
            const firebaseIdToken = await cred.user.getIdToken();
            await firebaseLogin(firebaseIdToken, cred.user.displayName || undefined, role);
        } catch (error: any) {
            if (error.code === 'SIGN_IN_CANCELLED' || error.code === '12501') {
                return;
            }
            const detail = error.code
                ? `[${error.code}] ${error.message || ''}`
                : (error.message || 'Unknown error');
            Alert.alert('Google Sign-Up Failed', detail);
        } finally {
            setGoogleLoading(false);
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
                            <MaterialCommunityIcons name="account-plus" size={64} color="#FF6B35" />
                        </View>
                        <Text style={styles.appName}>Zenran</Text>
                        <Text style={styles.tagline}>Create your account today</Text>
                    </Animatable.View>

                    <Animatable.View animation="fadeInUp" delay={300} duration={1000} style={styles.formContainer}>
                        <Text style={styles.headerTitle}>Get Started</Text>

                        <View style={styles.inputContainer}>
                            <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Full Name"
                                placeholderTextColor="#999"
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email"
                                placeholderTextColor="#999"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor="#999"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Ionicons
                                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputContainer}>
                            <Ionicons name="shield-checkmark-outline" size={20} color="#666" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Confirm Password"
                                placeholderTextColor="#999"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                <Ionicons
                                    name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                                    size={20}
                                    color="#666"
                                />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.roleContainer}>
                            <Text style={styles.roleLabel}>I want to:</Text>
                            <View style={styles.roleButtons}>
                                <TouchableOpacity
                                    style={[styles.roleButton, role === 'USER' && styles.roleButtonActive]}
                                    onPress={() => setRole('USER')}
                                >
                                    <View style={styles.roleIconContainer}>
                                        <MaterialCommunityIcons
                                            name="food-outline"
                                            size={24}
                                            color={role === 'USER' ? '#FF6B35' : '#666'}
                                        />
                                    </View>
                                    <Text style={[styles.roleButtonText, role === 'USER' && styles.roleButtonTextActive]}>
                                        Order Food
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.roleButton, role === 'OWNER' && styles.roleButtonActive]}
                                    onPress={() => setRole('OWNER')}
                                >
                                    <View style={styles.roleIconContainer}>
                                        <MaterialCommunityIcons
                                            name="store-outline"
                                            size={24}
                                            color={role === 'OWNER' ? '#FF6B35' : '#666'}
                                        />
                                    </View>
                                    <Text style={[styles.roleButtonText, role === 'OWNER' && styles.roleButtonTextActive]}>
                                        Sell Food
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.registerButton}
                            onPress={handleRegister}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={['#FF6B35', '#FF8C61']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.registerGradient}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.registerButtonText}>Create Account</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>

                        {/* Google Sign-Up Button */}
                        <TouchableOpacity
                            style={styles.googleButton}
                            onPress={handleGoogleSignUp}
                            disabled={googleLoading}
                            activeOpacity={0.8}
                        >
                            <View style={styles.googleButtonContent}>
                                {googleLoading ? (
                                    <ActivityIndicator color="#666" />
                                ) : (
                                    <>
                                        <View style={styles.googleIcon}>
                                            <Text style={styles.googleIconText}>G</Text>
                                        </View>
                                        <Text style={styles.googleButtonText}>Sign up with Google</Text>
                                    </>
                                )}
                            </View>
                        </TouchableOpacity>

                        <View style={styles.loginContainer}>
                            <Text style={styles.loginText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text style={styles.loginLink}>Sign In</Text>
                            </TouchableOpacity>
                        </View>
                    </Animatable.View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 20,
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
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
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 16,
    },
    tagline: {
        fontSize: 16,
        color: '#fff',
        opacity: 0.9,
        marginTop: 4,
    },
    formContainer: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 12,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 20,
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: 15,
        paddingHorizontal: 15,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        paddingVertical: 15,
        fontSize: 16,
        color: '#333',
    },
    roleContainer: {
        marginTop: 8,
        marginBottom: 24,
    },
    roleLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
    },
    roleButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    roleButton: {
        flex: 1,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#eee',
        backgroundColor: '#f8f9fa',
        alignItems: 'center',
        justifyContent: 'center',
    },
    roleButtonActive: {
        borderColor: '#FF6B35',
        backgroundColor: '#FFF5F2',
    },
    roleIconContainer: {
        marginBottom: 8,
    },
    roleButtonText: {
        color: '#666',
        fontSize: 14,
        fontWeight: '600',
    },
    roleButtonTextActive: {
        color: '#FF6B35',
    },
    registerButton: {
        borderRadius: 15,
        overflow: 'hidden',
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    registerGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    registerButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
    },
    loginText: {
        color: '#666',
        fontSize: 15,
    },
    loginLink: {
        color: '#FF6B35',
        fontSize: 15,
        fontWeight: 'bold',
    },
    googleButton: {
        marginTop: 16,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    googleButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    googleIcon: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#4285F4',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    googleIconText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    googleButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '600',
    },
});
