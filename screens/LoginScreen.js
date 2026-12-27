import React, { useState } from 'react';
import { Alert, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { supabase } from '../services/supabase';
import { signInWithGoogle } from '../services/googleAuth';
import { signInWithApple } from '../services/appleAuth';
import AppleSignInButton from '../components/AppleSignInButton';
import GoogleLogo from '../components/GoogleLogo';
import Logo from '../components/Logo';
import GuestModeBanner from '../components/GuestModeBanner';
import { Eye, EyeOff } from 'lucide-react-native';

export default function LoginScreen({ onSwitchToSignUp, onGoBack }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [appleLoading, setAppleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const isBusy = loading || googleLoading || appleLoading;

    async function signInWithEmail() {
        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: password,
            });

            if (error) {
                console.error("Erreur Auth Supabase:", error);
                let message = error.message;
                if (message?.includes('Invalid login credentials')) {
                    message = 'Email ou mot de passe incorrect.';
                }
                Alert.alert('Erreur de connexion', message || JSON.stringify(error));
            } else if (data?.session) {
                if (onGoBack) onGoBack();
            } else {
                Alert.alert('Erreur', "Impossible de récupérer la session.");
            }
        } catch (e) {
            console.error("Exception locale de connexion:", e);
            Alert.alert('Erreur inattendue', e.message || "Problème réseau ou serveur.");
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleSignIn() {
        setGoogleLoading(true);
        try {
            const success = await signInWithGoogle();
            if (success && onGoBack) onGoBack();
        } catch (error) {
            Alert.alert('Erreur', error.message);
        } finally {
            setGoogleLoading(false);
        }
    }

    async function handleAppleSignIn() {
        setAppleLoading(true);
        try {
            const result = await signInWithApple();
            if (!result.cancelled && onGoBack) onGoBack();
        } catch (error) {
            Alert.alert('Erreur', error.message || 'Impossible de se connecter avec Apple.');
        } finally {
            setAppleLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.card}>
                    <View style={styles.headerRow}>
                        <Text style={styles.title}>Se connecter</Text>
                        <Logo size={60} variant="brand" />
                    </View>

                    {/* Apple Button (iOS uniquement) */}
                    <View style={styles.inputContainer}>
                        <AppleSignInButton onPress={handleAppleSignIn} disabled={isBusy} />
                    </View>

                    {/* Google Button */}
                    <View style={styles.inputContainer}>
                        <TouchableOpacity
                            style={styles.googleButton}
                            onPress={handleGoogleSignIn}
                            disabled={isBusy}
                        >
                            {googleLoading ? (
                                <ActivityIndicator color="#292524" />
                            ) : (
                                <View style={styles.googleButtonContent}>
                                    <GoogleLogo size={19} style={styles.googleIcon} />
                                    <Text style={styles.googleButtonText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>Continuer avec Google</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Separator */}
                    <View style={styles.separator}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>ou</Text>
                        <View style={styles.separatorLine} />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Email</Text>
                        <TextInput
                            onChangeText={(text) => setEmail(text)}
                            value={email}
                            placeholder="email@address.com"
                            autoCapitalize={'none'}
                            style={styles.input}
                            placeholderTextColor="#999"
                        />
                    </View>

                    <View style={[styles.inputContainer, styles.mt2]}>
                        <Text style={styles.inputLabel}>Mot de passe</Text>
                        <View style={{ position: 'relative' }}>
                            <TextInput
                                onChangeText={(text) => setPassword(text)}
                                value={password}
                                secureTextEntry={!showPassword}
                                placeholder="••••••••"
                                autoCapitalize={'none'}
                                style={[styles.input, { paddingRight: 50 }]}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' }}
                            >
                                {showPassword ? <EyeOff size={20} color="#A8A29E" /> : <Eye size={20} color="#A8A29E" />}
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={[styles.inputContainer, styles.mt5]}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={signInWithEmail}
                            disabled={isBusy}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Se connecter</Text>}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.switchAuthRow}>
                        <Text style={styles.secondaryText}>Pas encore de compte ?</Text>
                        <TouchableOpacity
                            onPress={onSwitchToSignUp}
                            disabled={isBusy}
                        >
                            <Text style={styles.secondaryLinkText}>Inscris-toi !</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>

            {onGoBack && (
                <GuestModeBanner onPress={onGoBack} disabled={loading || googleLoading} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2', // seed-bg
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 40,
        paddingVertical: 24,
    },
    card: {
        width: '100%',
        maxWidth: 400,
        alignSelf: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 24,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#292524', // seed-text
    },
    inputContainer: {
        paddingVertical: 4,
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#78350F',
        marginBottom: 4,
    },
    input: {
        backgroundColor: '#F5F0E8', // seed-card
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 8,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#D4A574', // seed-border
        color: '#292524',
    },
    mt2: {
        marginTop: 6,
    },
    mt5: {
        marginTop: 14,
    },
    primaryButton: {
        backgroundColor: '#78350F', // seed-primary
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    switchAuthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 7,
    },
    secondaryText: {
        color: '#78716C', // seed-muted
        fontSize: 11,
    },
    secondaryLinkText: {
        color: '#78350F',
        fontSize: 11,
        opacity: 0.8,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    separator: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 14,
        marginBottom: 10,
    },
    separatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#D4A574',
    },
    separatorText: {
        marginHorizontal: 12,
        color: '#78716C',
        fontSize: 14,
    },
    googleButton: {
        height: 44,
        paddingHorizontal: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#D4A574',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    googleButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    googleIcon: {
        marginRight: 8,
    },
    googleButtonText: {
        color: '#292524',
        fontSize: 16,
        fontWeight: '600',
    },
});
