import React from 'react';
import { Modal, Pressable, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Cloud, ShieldCheck, RefreshCcw, Trash2, X } from 'lucide-react-native';
import Logo from './Logo';


export const ACCOUNT_PERKS = [
    {
        icon: Cloud,
        color: '#78350F',
        bgColor: 'rgba(120, 53, 15, 0.10)',
        bold: "Accès à un stockage en ligne",
        rest: "Déblocage de 30 Mo d'espace en ligne alloué pour sauvegarder tes pensées.",
    },
    {
        icon: ShieldCheck,
        color: '#D97706',
        bgColor: 'rgba(217, 119, 6, 0.12)',
        bold: 'Possibilité de sauvegarde auto',
        rest: 'Rien n’est envoyé en ligne tant que tu n’actives pas la « Sauvegarde Auto ».',
    },
    {
        icon: RefreshCcw,
        color: '#15803d',
        bgColor: 'rgba(21, 128, 61, 0.10)',
        bold: 'Récupération automatique',
        rest: 'Tes audios et étiquettes retrouvées dès ta prochaine connexion sur un nouvel appareil.',
    },
    {
        icon: Trash2,
        color: '#B91C1C',
        bgColor: 'rgba(185, 28, 28, 0.10)',
        bold: 'Annulation instantané',
        rest: 'Supprimer ton compte efface instantanément tes données en ligne ; elles resteront intactes sur ton téléphone.',
    },
];

/**
 * Modale réutilisable présentant les avantages de la création de compte gratuit.
 *
 * Props :
 * - visible (bool)           : contrôle l'affichage de la modale
 * - onClose (fn)             : ferme la modale
 * - onCreateAccount (fn)     : action du bouton "Créer un compte"
 * - showCreateButton (bool)  : affiche ou masque le bouton "Créer un compte"
 */
export default function AccountBenefitsModal({
    visible,
    onClose,
    onCreateAccount = undefined,
    showCreateButton = true,
}) {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            statusBarTranslucent={true}
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={onClose}
                        activeOpacity={0.2}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    >
                        <X size={18} color="#A8A29E" strokeWidth={2} />
                    </TouchableOpacity>

                    <View style={styles.headerRow}>

                        <View style={styles.headerTextCol}>
                            <Text
                                style={styles.title}
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.85}
                            >
                                Avantages d'un compte
                            </Text>
                            <Text style={styles.subtitle}>Sauvegarde Cloud • 30 Mo inclus</Text>
                        </View>

                        <Logo size={37} variant='brand' />

                    </View>

                    <View style={styles.divider} />

                    <View style={styles.perksBox}>
                        {ACCOUNT_PERKS.map((perk, idx) => {
                            const PerkIcon = perk.icon;
                            return (
                                <View key={idx} style={styles.perkRow}>
                                    <View style={[styles.perkIconCircle, { backgroundColor: perk.bgColor }]}>
                                        <PerkIcon size={18} color={perk.color} strokeWidth={2} />
                                    </View>
                                    <View style={styles.perkTextCol}>
                                        <Text style={styles.perkTextBold}>{perk.bold}</Text>
                                        <Text style={styles.perkText}>{perk.rest}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    <View style={styles.buttonsRow}>
                        <TouchableOpacity
                            style={[styles.cancelButton, showCreateButton && { flex: 0.85 }]}
                            onPress={onClose}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.cancelButtonText}>
                                {showCreateButton ? 'Plus tard' : 'Fermer'}
                            </Text>
                        </TouchableOpacity>
                        {showCreateButton && onCreateAccount && (
                            <TouchableOpacity
                                style={styles.confirmButton}
                                onPress={onCreateAccount}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.confirmButtonText} numberOfLines={1}>
                                    Créer un compte
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <Text style={styles.quickNote}>
                        Compte gratuit et prêt en moins d'1 min : juste une adresse mail et un mot de passe.
                    </Text>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(41, 37, 36, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    card: {
        width: '100%',
        maxWidth: 336,
        backgroundColor: '#FAF7F2',
        borderRadius: 20,
        paddingVertical: 24,
        paddingHorizontal: 22,
        borderWidth: 1,
        borderColor: '#D4A574',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10 },
            android: { elevation: 8 },
            web: { boxShadow: '0 4px 16px rgba(41, 37, 36, 0.2)' },
        }),
    },
    closeButton: {
        position: 'absolute',
        top: 6,
        right: 6,
        padding: 1,
        zIndex: 1,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingRight: 12,
    },
    headerTextCol: {
        flex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#292524',
    },
    subtitle: {
        fontSize: 12,
        fontWeight: '500',
        color: '#78716C',
        marginTop: 2,
    },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: '#E8D5BF',
        marginVertical: 18,
    },
    perksBox: {
        width: '100%',
        gap: 16,
        marginBottom: 24,
    },
    quickNote: {
        fontSize: 11,
        color: '#78716C',
        textAlign: 'center',
        lineHeight: 15,
        marginTop: 15,
    },
    perkRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 14,
    },
    perkIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    perkTextCol: {
        flex: 1,
    },
    perkTextBold: {
        fontSize: 14,
        fontWeight: '700',
        color: '#292524',
        marginBottom: 3,
    },
    perkText: {
        fontSize: 13,
        color: '#78716C',
        lineHeight: 19,
    },
    buttonsRow: {
        flexDirection: 'row',
        width: '100%',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D4A574',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    cancelButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#78716C',
    },
    confirmButton: {
        flex: 1.35,
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 10,
        backgroundColor: '#78350F',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },
    confirmButtonText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
});
