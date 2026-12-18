import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { supabase } from './supabase';

/**
 * Checks whether native Sign in with Apple is available on the current device.
 * Always returns false on Android and Web.
 * @returns {Promise<boolean>}
 */
export async function isAppleAuthAvailable() {
    if (Platform.OS !== 'ios') return false;
    try {
        return await AppleAuthentication.isAvailableAsync();
    } catch {
        return false;
    }
}

/**
 * Signs in natively with Apple on iOS and creates a Supabase session via signInWithIdToken.
 * Returns { cancelled: true, data: null } when the user dismisses the Apple sheet.
 * @returns {Promise<{ cancelled: boolean, data: object | null }>}
 */
export async function signInWithApple() {
    try {
        const rawNonce = Crypto.randomUUID();
        const hashedNonce = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            rawNonce
        );

        const credential = await AppleAuthentication.signInAsync({
            requestedScopes: [
                AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
            nonce: hashedNonce,
        });

        if (!credential.identityToken) {
            throw new Error("Aucun jeton d'identité Apple reçu.");
        }

        const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'apple',
            token: credential.identityToken,
            nonce: rawNonce,
        });

        if (error) throw error;

        // Apple only sends fullName on the very first sign-in for this app.
        const givenName = credential.fullName?.givenName || '';
        const familyName = credential.fullName?.familyName || '';
        const fullName = [givenName, familyName].filter(Boolean).join(' ').trim();
        if (fullName) {
            try {
                await supabase.auth.updateUser({
                    data: {
                        full_name: fullName,
                        given_name: givenName || null,
                        family_name: familyName || null,
                    },
                });
            } catch (metaError) {
                console.warn('Impossible de sauvegarder le nom Apple:', metaError);
            }
        }

        return { cancelled: false, data };
    } catch (error) {
        if (error?.code === 'ERR_REQUEST_CANCELED') {
            return { cancelled: true, data: null };
        }
        throw error;
    }
}
