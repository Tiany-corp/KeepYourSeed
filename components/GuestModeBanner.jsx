import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet, Platform } from 'react-native';
import { CloudOff, ArrowRight } from 'lucide-react-native';

/**
 * Bandeau pleine largeur en bas des écrans d'authentification
 * permettant d'accéder à l'application en mode local sans compte.
 */
export default function GuestModeBanner({ onPress, disabled = false }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={styles.guestBanner}
            disabled={disabled}
            activeOpacity={0.75}
        >
            <View style={styles.guestBannerHeader}>
                <CloudOff size={16} color="rgba(120, 53, 15, 0.72)" strokeWidth={2} />
                <Text style={styles.guestBannerTitle}>Continuer sans compte</Text>
                <ArrowRight size={16} color="rgba(120, 53, 15, 0.72)" strokeWidth={2} />
            </View>
            <Text style={styles.guestBannerSubtext}>
                Mode 100 % local : audio et étiquettes enregistrées uniquement sur cet appareil.
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    guestBanner: {
        width: '100%',
        backgroundColor: 'rgba(245, 240, 232, 0.55)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(212, 165, 116, 0.45)',
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 26 : 16,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    guestBannerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 4,
    },
    guestBannerTitle: {
        color: 'rgba(120, 53, 15, 0.72)',
        fontSize: 15,
        fontWeight: '700',
    },
    guestBannerSubtext: {
        textAlign: 'center',
        color: 'rgba(120, 113, 108, 0.8)',
        fontSize: 12,
        lineHeight: 16,
        maxWidth: 320,
    },
});
