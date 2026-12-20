import React, { useState } from 'react';
import { Alert, View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { supabase } from '../services/supabase';
import { signInWithGoogle } from '../services/googleAuth';
import { signInWithApple } from '../services/appleAuth';
import AppleSignInButton from '../components/AppleSignInButton';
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
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showBenefitsModal, setShowBenefitsModal] = useState(false);
    const isBusy = loading || googleLoading || appleLoading;

    async function signUpWithEmail() {
        if (!acceptedTerms) {
            Alert.alert('Conditions requises', "Veuillez accepter les conditions d'utilisation et la politique de confidentialité.");
            return;
        }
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
        if (!acceptedTerms) {
            Alert.alert('Conditions requises', "Veuillez accepter les conditions d'utilisation et la politique de confidentialité.");
            return;
        }
        setGoogleLoading(true);
        try {
            await signInWithGoogle();
            if (onGoBack) onGoBack();
        } catch (error) {
            Alert.alert('Erreur', error.message);
        } finally {
            setGoogleLoading(false);
        }
    }

    async function handleAppleSignIn() {
        if (!acceptedTerms) {
            Alert.alert('Conditions requises', "Veuillez accepter les conditions d'utilisation et la politique de confidentialité.");
            return;
        }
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
                        <View style={styles.headerTextCol}>
                            <Text style={styles.title}>Créer un compte</Text>
                            <TouchableOpacity
                                style={styles.subtitleRow}
                                onPress={() => setShowBenefitsModal(true)}
                                activeOpacity={0.7}
                                hitSlop={{ top: 8, bottom: 8, left: 4, right: 10 }}
                            >
                                <Text style={styles.subtitle}>Gratuit • Avantages Seeder+</Text>
                                <Info size={14} color="#78350F" strokeWidth={2} />
                            </TouchableOpacity>
                        </View>
                        <Logo size={42} variant="brand" />
                    </View>

                    <View style={styles.inputContainer}>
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
                        <View style={{ position: 'relative' }}>
                            <TextInput
                                onChangeText={(text) => setPassword(text)}
                                value={password}
                                secureTextEntry={!showPassword}
                                placeholder="Mot de passe"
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
                        <View style={{ position: 'relative' }}>
                            <TextInput
                                onChangeText={(text) => setConfirmPassword(text)}
                                value={confirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                placeholder="Confirmer le mot de passe"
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

                    <View style={styles.switchAuthRow}>
                        <Text style={styles.secondaryText}>Déjà un compte ?</Text>
                        <TouchableOpacity
                            onPress={onSwitchToLogin}
                            disabled={isBusy}
                        >
                            <Text style={styles.secondaryLinkText}>Connecte-toi !</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.inputContainer, styles.mt5]}>
                        <TouchableOpacity
                            style={[styles.primaryButton, !acceptedTerms && { opacity: 0.5 }]}
                            onPress={signUpWithEmail}
                            disabled={isBusy}
                        >
                            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>Créer mon compte*</Text>}
                        </TouchableOpacity>
                    </View>

                    {/* Separator */}
                    <View style={styles.separator}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>ou</Text>
                        <View style={styles.separatorLine} />
                    </View>

                    <View style={styles.inputContainer}>
                        <AppleSignInButton onPress={handleAppleSignIn} disabled={isBusy} />
                    </View>

                    <View style={styles.inputContainer}>
                        <TouchableOpacity
                            style={[styles.googleButton, !acceptedTerms && { opacity: 0.5 }]}
                            onPress={handleGoogleSignIn}
                            disabled={isBusy}
                        >
                            {googleLoading ? (
                                <ActivityIndicator color="#292524" />
                            ) : (
                                <View style={styles.googleButtonContent}>
                                    <Text style={styles.googleIcon}>G</Text>
                                    <Text style={styles.googleButtonText}>Créer via Google*</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 24, paddingHorizontal: 4 }}>
                        <TouchableOpacity
                            onPress={() => setAcceptedTerms(!acceptedTerms)}
                            style={{
                                width: 24,
                                height: 24,
                                borderRadius: 7,
                                borderWidth: 2,
                                borderColor: acceptedTerms ? '#78350F' : '#D4A574',
                                backgroundColor: acceptedTerms ? '#78350F' : 'transparent',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 10,
                                marginTop: 1,
                            }}
                        >
                            {acceptedTerms && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                        </TouchableOpacity>
                        <Text style={{ flex: 1, color: '#78716C', fontSize: 13, lineHeight: 20 }}>
                            *J'accepte les{' '}
                            <Text onPress={onShowTerms} style={{ color: '#78350F', fontWeight: 'bold', textDecorationLine: 'underline' }}>
                                Conditions d'Utilisation
                            </Text>
                            {' '}et la{' '}
                            <Text onPress={onShowTerms} style={{ color: '#78350F', fontWeight: 'bold', textDecorationLine: 'underline' }}>
                                Politique de Confidentialité
                            </Text>
                        </Text>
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
    scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 40, paddingTop: 60 },
    card: { width: '100%', maxWidth: 400, alignSelf: 'center' },
    title: { fontSize: 27, fontWeight: 'bold', color: '#292524' },
    subtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 3,
    },
    subtitle: { fontSize: 12, fontWeight: '500', color: '#78716C' },
    inputContainer: { paddingVertical: 4 },
    input: { backgroundColor: '#F5F0E8', padding: 16, borderRadius: 8, fontSize: 16, borderWidth: 1, borderColor: '#D4A574', color: '#292524' },
    mt2: { marginTop: 8 },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        marginBottom: 20,
    },
    headerTextCol: {
        flex: 1,
    },
    mt5: { marginTop: 20 },
    primaryButton: { backgroundColor: '#78350F', padding: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', elevation: 2 },
    primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    switchAuthRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 6,
        marginTop: 8,
    },
    secondaryText: {
        color: '#78716C',
        fontSize: 14,
    },
    secondaryLinkText: {
        color: '#78350F',
        fontSize: 14,
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    separator: { flexDirection: 'row', alignItems: 'center', marginVertical: 5 },
    separatorLine: { flex: 1, height: 1, backgroundColor: '#D4A574' },
    separatorText: { marginHorizontal: 12, color: '#78716C', fontSize: 14 },
    googleButton: { padding: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#D4A574', elevation: 1 },
    googleButtonContent: { flexDirection: 'row', alignItems: 'center' },
    googleIcon: { fontSize: 20, fontWeight: 'bold', color: '#4285F4', marginRight: 10 },
    googleButtonText: { color: '#292524', fontSize: 16, fontWeight: '600' },

});
