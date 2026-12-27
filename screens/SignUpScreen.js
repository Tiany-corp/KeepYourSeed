import React, { useRef, useState } from 'react';
import { Alert, Animated, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { supabase } from '../services/supabase';
import { signInWithGoogle } from '../services/googleAuth';
import { signInWithApple } from '../services/appleAuth';
import AppleSignInButton from '../components/AppleSignInButton';
import GoogleLogo from '../components/GoogleLogo';
import Logo from '../components/Logo';
import GuestModeBanner from '../components/GuestModeBanner';
import AccountBenefitsModal from '../components/AccountBenefitsModal';
import { Check, Eye, EyeOff, Info } from 'lucide-react-native';

export default function SignUpScreen({ onSwitchToLogin, onShowTerms, onGoBack }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [appleLoading, setAppleLoading] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [termsError, setTermsError] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showBenefitsModal, setShowBenefitsModal] = useState(false);
    const termsShakeAnim = useRef(new Animated.Value(0)).current;
    const isBusy = loading || googleLoading || appleLoading;

    function triggerTermsShake() {
        termsShakeAnim.setValue(0);
        Animated.sequence([
            Animated.timing(termsShakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
            Animated.timing(termsShakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
            Animated.timing(termsShakeAnim, { toValue: -5, duration: 55, useNativeDriver: true }),
            Animated.timing(termsShakeAnim, { toValue: 5, duration: 55, useNativeDriver: true }),
            Animated.timing(termsShakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
        ]).start();
    }

    function requireAcceptedTerms() {
        if (acceptedTerms) return true;
        setTermsError(true);
        triggerTermsShake();
        return false;
    }

    async function signUpWithEmail() {
        if (!requireAcceptedTerms()) return;
        if (password !== confirmPassword) {
            Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password: password,
            });

            if (error) {
                console.error("Erreur Auth Supabase:", error);
                Alert.alert("Erreur d'inscription", error.message || JSON.stringify(error));
            } else if (data?.session) {
                // Connexion automatique réussie → retour à l'écran principal
                if (onGoBack) onGoBack();
            } else {
                // Fallback si la confirmation email est réactivée
                Alert.alert('Vérifiez vos emails', 'Un lien de confirmation a été envoyé à votre adresse email.');
            }
        } catch (e) {
            console.error("Exception locale d'inscription:", e);
            Alert.alert('Erreur inattendue', e.message || "Problème réseau ou serveur.");
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleSignIn() {
        if (!requireAcceptedTerms()) return;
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
        if (!requireAcceptedTerms()) return;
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
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={styles.card}>
                    <View style={styles.headerRow}>
                        <View style={styles.titleRow}>
                            <Text
                                style={styles.title}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.85}
                            >
                                Créer un compte
                            </Text>
                            <TouchableOpacity
                                onPress={() => setShowBenefitsModal(true)}
                                activeOpacity={0.7}
                                hitSlop={{ top: 10, bottom: 10, left: 8, right: 10 }}
                                style={{ marginBottom: 12 }}
                            >
                                <Info size={13} color="#292524" strokeWidth={2} />
                            </TouchableOpacity>
                        </View>
                        <Logo size={42} variant="brand" />
                    </View>

                    <View style={styles.inputContainer}>
                        <AppleSignInButton onPress={handleAppleSignIn} disabled={isBusy} />
                    </View>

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

                    <Animated.View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 10, paddingHorizontal: 4, transform: [{ translateX: termsShakeAnim }] }}>
                        <TouchableOpacity
                            onPress={() => {
                                const next = !acceptedTerms;
                                setAcceptedTerms(next);
                                if (next) setTermsError(false);
                            }}
                            style={{
                                width: 20,
                                height: 20,
                                borderRadius: 6,
                                borderWidth: 2,
                                borderColor: termsError ? '#DC2626' : (acceptedTerms ? '#78350F' : '#D4A574'),
                                backgroundColor: acceptedTerms ? '#78350F' : (termsError ? 'rgba(220, 38, 38, 0.08)' : 'transparent'),
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 10,
                                marginTop: 1,
                            }}
                        >
                            {acceptedTerms && <Check size={13} color="#FFFFFF" strokeWidth={3} />}
                        </TouchableOpacity>
                        <Text style={{ flex: 1, color: termsError ? '#DC2626' : '#78716C', fontSize: 11, lineHeight: 18 }}>
                            J'accepte les{' '}
                            <Text onPress={onShowTerms} style={{ color: termsError ? '#DC2626' : '#78350F', fontWeight: 'bold', textDecorationLine: 'underline' }}>
                                Conditions d'Utilisation et la Politique de Confidentialité
                            </Text>

                        </Text>
                    </Animated.View>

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

                    <View style={[styles.inputContainer, styles.mt2]}>
                        <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
                        <View style={{ position: 'relative' }}>
                            <TextInput
                                onChangeText={(text) => setConfirmPassword(text)}
                                value={confirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                placeholder="••••••••"
                                autoCapitalize={'none'}
                                style={[styles.input, { paddingRight: 50 }]}
                                placeholderTextColor="#999"
                            />
                            <TouchableOpacity
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                style={{ position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center' }}
                            >
                                {showConfirmPassword ? <EyeOff size={20} color="#A8A29E" /> : <Eye size={20} color="#A8A29E" />}
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={[styles.inputContainer, styles.mt5]}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={signUpWithEmail}
                            disabled={isBusy}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Créer mon compte</Text>}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.switchAuthRow}>
                        <Text style={styles.secondaryText}>Déjà un compte ?</Text>
                        <TouchableOpacity
                            onPress={onSwitchToLogin}
                            disabled={isBusy}
                            hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
                        >
                            <Text style={styles.secondaryLinkText}>Connecte-toi !</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>

            {onGoBack && (
                <GuestModeBanner onPress={onGoBack} disabled={loading || googleLoading} />
            )}

            <AccountBenefitsModal
                visible={showBenefitsModal}
                onClose={() => setShowBenefitsModal(false)}
                showCreateButton={false}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FAF7F2' },
    scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 36, paddingTop: 28, paddingBottom: 24 },
    card: { width: '100%', maxWidth: 400, alignSelf: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#292524', flexShrink: 1 },
    inputContainer: { paddingVertical: 4 },
    inputLabel: { fontSize: 13, fontWeight: '600', color: '#78350F', marginBottom: 4 },
    input: { backgroundColor: '#F5F0E8', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 8, fontSize: 16, borderWidth: 1, borderColor: '#D4A574', color: '#292524' },
    mt2: { marginTop: 6 },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 18,
    },
    titleRow: {
        flexShrink: 1,
        minWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    mt5: { marginTop: 14 },
    primaryButton: { backgroundColor: '#78350F', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', elevation: 2 },
    primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    switchAuthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 5,
    },
    secondaryText: {
        color: '#78716C',
        fontSize: 11,
    },
    secondaryLinkText: {
        color: '#78350F',
        opacity: 0.8,
        fontSize: 11,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    separator: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginBottom: 10 },
    separatorLine: { flex: 1, height: 1, backgroundColor: '#D4A574' },
    separatorText: { marginHorizontal: 12, color: '#78716C', fontSize: 14 },
    googleButton: { height: 44, paddingHorizontal: 14, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#D4A574', elevation: 1 },
    googleButtonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    googleIcon: { marginRight: 8 },
    googleButtonText: { color: '#292524', fontSize: 16, fontWeight: '600' },

});
