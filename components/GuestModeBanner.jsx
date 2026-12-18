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
                <CloudOff size={16} color="#78350F" strokeWidth={2} />
                <Text style={styles.guestBannerTitle}>Continuer sans compte</Text>
                <ArrowRight size={16} color="#78350F" strokeWidth={2} />
            </View>
            <Text style={styles.guestBannerSubtext}>
                Mode 100% local : Tes audios et étiquettes personnalisées resteront sur ton téléphone, sans option de sauvegarde sur ton compte.
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    guestBanner: {
        width: '100%',
        backgroundColor: '#F5F0E8',
        borderTopWidth: 1,
        borderTopColor: '#D4A574',
        paddingTop: 14,
        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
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
        color: '#78350F',
        fontSize: 15,
        fontWeight: '700',
    },
    guestBannerSubtext: {
        textAlign: 'center',
        color: '#78716C',
        fontSize: 12,
        lineHeight: 16,
        maxWidth: 280,
    },
});
