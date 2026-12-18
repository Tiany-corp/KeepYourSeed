import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { isAppleAuthAvailable } from '../services/appleAuth';

/**
 * Bouton officiel "Continuer avec Apple" conforme aux Apple Human Interface Guidelines.
 * Ne rend rien sur Android, Web ou si Sign in with Apple n'est pas disponible sur l'appareil.
 */
export default function AppleSignInButton({ onPress, disabled = false, style }) {
    const [available, setAvailable] = useState(false);

    useEffect(() => {
        let mounted = true;
        isAppleAuthAvailable().then((isAvailable) => {
            if (mounted) setAvailable(isAvailable);
        });
        return () => {
            mounted = false;
        };
    }, []);

    if (!available) return null;

    const handlePress = () => {
        if (disabled || !onPress) return;
        onPress();
    };

    return (
        <View style={styles.wrapper} pointerEvents={disabled ? 'none' : 'auto'}>
            <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={8}
                style={[styles.button, style]}
                onPress={handlePress}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        width: '100%',
    },
    button: {
        width: '100%',
        height: 52,
    },
});
