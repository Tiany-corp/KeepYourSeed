import { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Pressable, Animated, Platform, Alert, StyleSheet, Switch, ActivityIndicator, ScrollView, TextInput, Modal, InteractionManager } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAlert } from '../contexts/AlertContext';
import { supabase } from '../services/supabase';
import { clearRecordings, getWifiOnlyPreference, setWifiOnlyPreference, getAutoSyncPreference, setAutoSyncPreference, getCloudQuota, setCloudQuota, getRecordings, calculateStorageSize, formatSize, formatStorageRatio } from '../services/storage';
import { Settings, X, Trash2, LogOut, LogIn, CloudUpload, ShieldCheck, Database, Info, Wifi, RefreshCcw, Inbox, Cloud, CloudOff, Wrench, Bell, Send, Trees, UserPlus } from 'lucide-react-native';
import * as Notifications from 'expo-notifications';
import { fetchTotalCloudUsage } from '../services/cloud';
import { syncAll, forcePushAllLocalNotes } from '../services/sync';
import Logo from './Logo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePushNotifications } from '../hooks/usePushNotifications';
import TimeWheelPickerModal from './TimeWheelPickerModal';

const DRAWER_WIDTH = 280;

const ACCOUNT_PERKS = [
    {
        icon: Cloud,
        color: '#78350F',
        bold: 'Taille de la sauvegarde',
        rest: "L'espace de la sauvegarde en ligne est de 30 Mo. Cela représente environ 30 audios d'1 min.",
    },
    {
        icon: ShieldCheck,
        color: '#D97706',
        bold: 'Contrôle de ta sauvegarde',
        rest: 'Par défaut, tes audios sont enregistré uniquement sur ton appareil. Ils sont sauvegardés sur ton compte uniquement lorsque tu actives la "Sauvegarde Auto."',
    },
    {
        icon: RefreshCcw,
        color: '#15803d',
        bold: 'Synchronisation automatique',
        rest: 'Tu rentrouveras tous tes audios et étiquettes personnalisées sauvegardés dès ta prochaine connexion sur un nouvel appareil.',
    },
    {
        icon: Trash2,
        color: '#B91C1C',
        bold: 'Suppression en un clic',
        rest: 'Tu peux supprimer toutes tes données en lignes à tous moment en supprimant ton compte. Tout des audios présent sur ton appareil resteront intact.',
    },
];

export default function SettingsDrawer({ visible, onClose, session, onDataCleared, onGoToAuth }) {
    const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
    const overlayOpacity = useRef(new Animated.Value(0)).current;
    const [isRendered, setIsRendered] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isRepairing, setIsRepairing] = useState(false);
    const [wifiOnly, setWifiOnly] = useState(false);
    const [autoSync, setAutoSync] = useState(true);
    const { showAlert } = useAlert();
    const navigation = useNavigation();
    const [storageStats, setStorageStats] = useState({ local: 0, total: 0, percent: 100, formattedSize: '0 Mo' });
    const [cloudUsage, setCloudUsage] = useState(0); // en octets
    const [cloudQuota, setCloudQuotaState] = useState(30 * 1024 * 1024); // 30 Mo par défaut
    const [secretClicks, setSecretClicks] = useState(0);

    const { scheduleRotatingDailyReminders, cancelDailyReminder } = usePushNotifications(session);
    const [dailyReminderEnabled, setDailyReminderEnabled] = useState(false);
    const [dailyReminderTime, setDailyReminderTime] = useState('20:00');
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [showAutoSyncModal, setShowAutoSyncModal] = useState(false);
    const [showAccountBenefitsModal, setShowAccountBenefitsModal] = useState(false);

    const handleConfirmAutoSync = async () => {
        setAutoSync(true);
        await setAutoSyncPreference(true);
        setShowAutoSyncModal(false);
    };

    const handleCancelAutoSync = () => {
        setShowAutoSyncModal(false);
    };

    const handleTimeSave = async (newTime) => {
        setDailyReminderTime(newTime);
        await AsyncStorage.setItem('dailyReminderTime', newTime);
        const [h, m] = newTime.split(':').map(Number);
        await scheduleRotatingDailyReminders(h, m);
        showAlert('Heure modifiée', `Rappel programmé à ${newTime}`, 'success');
    };

    const loadStorageStats = async () => {
        const recordings = await getRecordings();
        const nonDeleted = recordings.filter(r => !r.deletedAt);
        const local = nonDeleted.filter(r => r.localUri).length;
        const total = nonDeleted.length;
        const percent = total > 0 ? Math.round((local / total) * 100) : 100;

        const sizeBytes = await calculateStorageSize(recordings);
        const formattedSize = formatSize(sizeBytes);

        // Estimation du poids manquant (1 min = ~0.5 Mo)
        const missing = nonDeleted.filter(r => !r.localUri);
        const totalMissingDurationMs = missing.reduce((sum, r) => sum + (r.duration || 60000), 0);
        const missingMo = ((totalMissingDurationMs / 60000) * 0.5).toFixed(1);

        setStorageStats({ local, total, percent, formattedSize, missingMo });

        // Charger aussi l'usage Cloud réel depuis Supabase
        if (session?.user?.id) {
            const usage = await fetchTotalCloudUsage(session.user.id);
            setCloudUsage(usage);
        }
    };

    // Load preferences and stats on mount or when visible
    useEffect(() => {
        if (visible) {
            const task = InteractionManager.runAfterInteractions(() => {
                loadStorageStats();
            });
            (async () => {
                const pref = await getWifiOnlyPreference();
                setWifiOnly(pref);
                const autoSyncPref = await getAutoSyncPreference();
                setAutoSync(autoSyncPref);
                const currentQuota = await getCloudQuota();
                setCloudQuotaState(currentQuota);

                const reminderEnabled = await AsyncStorage.getItem('dailyReminderEnabled');
                const reminderTime = await AsyncStorage.getItem('dailyReminderTime');
                setDailyReminderEnabled(reminderEnabled === 'true');
                if (reminderTime) setDailyReminderTime(reminderTime);
            })();
            return () => {
                if (task && typeof task.cancel === 'function') task.cancel();
            };
        }
    }, [visible]);

    const handleSecretClick = async () => {
        const next = secretClicks + 1;
        setSecretClicks(next);
        if (next === 10) {
            const EXTENDED_QUOTA = 800 * 1024 * 1024; // 800 Mo
            await setCloudQuota(EXTENDED_QUOTA);
            setCloudQuotaState(EXTENDED_QUOTA);
            showAlert('🔓 Quota Étendu', 'Mode développeur activé : Quota cloud passé à 800 Mo !', 'success');
            setSecretClicks(0);
        }
    };

    useEffect(() => {
        const useNative = Platform.OS !== 'web';
        if (visible) {
            setIsRendered(true);
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: useNative,
                }),
                Animated.timing(overlayOpacity, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: useNative,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: -DRAWER_WIDTH,
                    duration: 200,
                    useNativeDriver: useNative,
                }),
                Animated.timing(overlayOpacity, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: useNative,
                }),
            ]).start(() => setIsRendered(false));
        }
    }, [visible]);

    const handleSync = async () => {
        if (!session?.user?.id) return;

        setIsSyncing(true);
        try {
            const { syncAll } = require('../services/sync');
            const result = await syncAll(session.user.id, true); // true = Manual sync
            if (result.success) {
                if (result.pushed > 0 || result.pulled > 0) {
                    let msg = '';
                    if (result.pushed > 0) msg += `${result.pushed} envoyée(s). \n`;
                    if (result.pulled > 0) {
                        msg += `${result.pulled} récupérée(s)`;
                        if (result.newTitles && result.newTitles.length > 0) {
                            const titles = result.newTitles.slice(0, 3).map(t => `"${t}"`).join(', ');
                            const more = result.newTitles.length > 3 ? ` et ${result.newTitles.length - 3} autre(s)` : '';
                            msg += ` : ${titles}${more}.`;
                        } else {
                            msg += '.';
                        }
                    }
                    if (result.oversized && result.oversized.length > 0) {
                        msg += `\n\n⚠️ ${result.oversized.length} note(s) trop longue(s) (ex: "${result.oversized[0]}") gardée(s) uniquement en local.`;
                    }
                    showAlert('Succès', msg.trim() || 'Synchronisation terminée !', 'success');
                    if (onDataCleared) onDataCleared(); // Rafraîchir l'historique
                    loadStorageStats(); // Mettre à jour les stats de stockage
                } else if (result.oversized && result.oversized.length > 0) {
                    showAlert('Fichier trop long', `${result.oversized.length} note(s) ignorée(s) pour le Cloud car elle dépasse 40 minutes (gardée en local).`, 'warning');
                    loadStorageStats();
                } else {
                    showAlert('À jour', 'Toutes vos pensées sont déjà synchronisées.', 'success');
                    loadStorageStats();
                }
            } else {
                showAlert('Erreur', 'La synchronisation a échoué.', 'error');
            }
        } catch (e) {
            console.error('Sync failed:', e);
            showAlert('Erreur', 'Un problème est survenu lors de la synchronisation.', 'error');
        } finally {
            setIsSyncing(false);
        }
    };

    const handleRepairSync = async () => {
        if (!session?.user?.id || isRepairing) return;
        setIsRepairing(true);
        try {
            const result = await forcePushAllLocalNotes(session.user.id);
            if (result.success) {
                showAlert('Réparation terminée', `${result.repaired} notes ont été préparées et ${result.pushed} envoyées.`, 'success');
            } else {
                showAlert('Erreur', 'La réparation a échoué.', 'error');
            }
        } catch (e) {
            showAlert('Erreur', 'Une erreur est survenue.', 'error');
        } finally {
            setIsRepairing(false);
        }
    };

    const handleLogout = async () => {
        try {
            await supabase.auth.signOut();
            onClose();
        } catch (e) {
            console.error('Logout failed:', e);
        }
    };

    const handleDeleteAccount = () => {
        const confirmMsg = "Es-tu sûr de vouloir supprimer ton compte ? Tes données sur le Cloud seront effacées (compte + audio), mais tes vocaux locaux resteront sur ton téléphone.";
        const executeDelete = async () => {
            if (!session?.user?.id) return;
            setIsSyncing(true);
            try {
                const { deleteUserAccount } = require('../services/cloud');
                const success = await deleteUserAccount(session.user.id);
                if (success) {
                    // On ne vide pas le local pour ne pas affecter les audios "hors ligne" ou des autres comptes
                    await supabase.auth.signOut();
                    onClose();
                } else {
                    showAlert('Erreur', 'Impossible de supprimer le compte pour le moment.', 'error');
                }
            } catch (e) {
                console.error('Delete account failed:', e);
                showAlert('Erreur', 'Une erreur est survenue.', 'error');
            } finally {
                setIsSyncing(false);
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm(confirmMsg)) executeDelete();
        } else {
            Alert.alert('🚨 Suppression Définitive', confirmMsg, [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Supprimer mon compte', style: 'destructive', onPress: executeDelete }
            ]);
        }
    };

    const handleClearLocalData = () => {
        const confirmMsg = "Supprimer toutes les notes sur ce téléphone ? Elles resteront sur ton Cloud.";
        const executeClear = async () => {
            setIsSyncing(true);
            try {
                await clearRecordings();
                if (onDataCleared) onDataCleared();
                showAlert('Succès', 'Stockage local vidé.', 'success');
                loadStorageStats();
            } finally {
                setIsSyncing(false);
            }
        };

        if (Platform.OS === 'web') {
            if (window.confirm(confirmMsg)) executeClear();
        } else {
            Alert.alert('⚠️ Attention', confirmMsg, [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Vider', style: 'destructive', onPress: executeClear }
            ]);
        }
    };

    if (!isRendered) return null;

    return (
        <View style={styles.container}>
            {/* Overlay sombre cliquable pour fermer */}
            <Animated.View
                style={[styles.overlay, { opacity: overlayOpacity }]}
            >
                <TouchableOpacity style={styles.overlayTouchable} onPress={onClose} activeOpacity={1} />
            </Animated.View>

            {/* Drawer animé */}
            <Animated.View
                style={[
                    styles.drawer,
                    { transform: [{ translateX: slideAnim }] },
                    Platform.OS === 'web'
                        ? { boxShadow: '4px 0 15px rgba(0,0,0,0.15)' }
                        : { shadowColor: '#000', shadowOffset: { width: 4, height: 0 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 10 }
                ]}
            >
                {/* Header */}
                <View style={[styles.header, Platform.OS === 'web' ? { paddingTop: 20 } : { paddingTop: 48 }]}>
                    <View style={styles.headerTitleContainer}>
                        <Settings size={20} color="#292524" style={{ marginRight: 8 }} />
                        <Text style={styles.headerTitle}>Paramètres</Text>
                    </View>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <X size={24} color="#78716C" />
                    </TouchableOpacity>
                </View>

                {/* Infos utilisateur */}
                {session?.user ? (
                    <View style={styles.userInfoContainer}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {session.user.email?.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <Text style={styles.emailText} numberOfLines={1}>
                            {session.user.email}
                        </Text>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={styles.userInfoContainer}
                        onPress={() => setShowAccountBenefitsModal(true)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.guestAvatar}>
                            <UserPlus size={26} color="#78350F" strokeWidth={1.8} />
                        </View>
                        <Text style={styles.notConnectedText}>
                            Crée un compte gratuit pour retrouver tes pensées n'importe où.
                            <View style={styles.info}>
                                <Info size={14} color="#78350F" strokeWidth={2} />
                            </View>
                        </Text>
                    </TouchableOpacity>
                )}

                <View style={styles.separator} />

                {/* Menu items */}
                <ScrollView style={styles.menuContainer} showsVerticalScrollIndicator={false}>
                    {/* =================================================== */}
                    {/* 1ère SECTION : FONCTIONNALITÉS CLOUD (avec compte)  */}
                    {/* =================================================== */}
                    {session?.user && (
                        <>
                            {/* Info de stockage CLOUD */}
                            <View style={{ paddingVertical: 10, paddingHorizontal: 20 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                    <Cloud size={20} color="#78350F" style={[styles.menuIcon, { marginTop: 2 }]} />
                                    <View style={{ flex: 1 }}>
                                        {/* Ligne 1 : Titre et Chiffres */}
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                            <Text style={[styles.menuItemText, { fontSize: 15 }]}>Stockage Cloud</Text>
                                            <Text style={{ fontSize: 12, fontWeight: '600', color: (cloudUsage / cloudQuota) > 0.9 ? '#991B1B' : '#A8A29E' }}>
                                                {formatStorageRatio(cloudUsage, cloudQuota)}
                                            </Text>
                                        </View>

                                        {/* Ligne 2 : La barre */}
                                        <View style={{ height: 6, backgroundColor: '#E8D5BF', borderRadius: 3, overflow: 'hidden' }}>
                                            <View
                                                style={{
                                                    height: '100%',
                                                    width: `${Math.min((cloudUsage / cloudQuota) * 100, 100)}%`,
                                                    backgroundColor: (cloudUsage / cloudQuota) > 0.9 ? '#DC2626' : '#78350F',
                                                    borderRadius: 3
                                                }}
                                            />
                                        </View>

                                        {/* Ligne 3 : Alerte dynamique selon le quota */}
                                        {cloudUsage >= cloudQuota ? (
                                            <Text style={{ fontSize: 11, color: '#DC2626', marginTop: 6, fontWeight: '700' }}>
                                                ❌ Quota atteint. Vos prochains audios seront sauvegardés uniquement sur ce téléphone.
                                            </Text>
                                        ) : (cloudUsage / cloudQuota) > 0.9 ? (
                                            <Text style={{ fontSize: 11, color: '#D97706', marginTop: 6, fontWeight: '500' }}>
                                                ⚠️ Quota presque atteint, pensez à faire du tri.
                                            </Text>
                                        ) : null}
                                    </View>
                                </View>
                            </View>

                            {/* Save Cloud Auto (Switch) */}
                            <View style={[styles.menuItem, { paddingVertical: 10, justifyContent: 'space-between' }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {autoSync ? (
                                        <Cloud size={20} color="#10B981" style={styles.menuIcon} />
                                    ) : (
                                        <CloudOff size={20} color="#78716C" opacity={0.6} style={styles.menuIcon} />
                                    )}
                                    <Text style={styles.menuItemText}>Sauvegarde Auto</Text>
                                </View>
                                <Switch
                                    value={autoSync}
                                    onValueChange={async (value) => {
                                        if (value) {
                                            setShowAutoSyncModal(true);
                                        } else {
                                            setAutoSync(false);
                                            await setAutoSyncPreference(false);
                                        }
                                    }}
                                    trackColor={{ false: '#E7E5E4', true: '#D4A574' }}
                                    thumbColor={autoSync ? '#78350F' : '#F5F5F4'}
                                />
                            </View>

                            {/* Enregistrer dans le cloud (Bouton synchro manuelle) */}
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={handleSync}
                                disabled={isSyncing}
                            >
                                <CloudUpload size={20} color="#78350F" style={styles.menuIcon} />
                                <Text style={styles.menuItemText}>
                                    {isSyncing ? 'Synchronisation...' : 'Enregistrer dans le cloud'}
                                </Text>
                                {isSyncing && <ActivityIndicator size="small" color="#78350F" style={{ marginLeft: 10 }} />}
                            </TouchableOpacity>

                            <View style={[styles.separator, { marginVertical: 10 }]} />
                        </>
                    )}

                    {/* =================================================== */}
                    {/* 2ème SECTION : FONCTIONNALITÉS LOCALES (sans compte) */}
                    {/* =================================================== */}

                    {/* Stockage local */}
                    <View style={{ paddingVertical: 10, paddingHorizontal: 20 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Database size={20} color="#78350F" style={styles.menuIcon} />
                                <View>
                                    <Text style={styles.menuItemText}>Stockage local</Text>
                                    <Text style={{ fontSize: 13, color: '#A8A29E', marginTop: 2 }}>{storageStats.formattedSize} ({storageStats.local} audios)</Text>
                                </View>
                            </View>
                            {session?.user && storageStats.local < storageStats.total && (
                                <TouchableOpacity
                                    style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignItems: 'center' }}
                                    onPress={async () => {
                                        setIsSyncing(true);
                                        const recordings = await getRecordings();
                                        const { cacheSupabaseAudioLocally } = require('../services/storage');
                                        await cacheSupabaseAudioLocally(recordings);
                                        await loadStorageStats();
                                        setIsSyncing(false);
                                    }}
                                >
                                    <Text style={{ fontSize: 12, color: '#D97706', fontWeight: '600' }}>
                                        {(storageStats.total - storageStats.local)} en attente
                                    </Text>
                                    <Text style={{ fontSize: 10, color: '#D97706', marginTop: 2 }}>
                                        (~{storageStats.missingMo} Mo)
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Mon Jardin */}
                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => { onClose(); navigation.navigate('Garden'); }}
                    >
                        <Trees size={20} color="#15803d" style={styles.menuIcon} />
                        <Text style={styles.menuItemText}>Mon Jardin</Text>
                    </TouchableOpacity>

                    {/* Ma Corbeille */}
                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => { onClose(); navigation.navigate('Trash'); }}
                    >
                        <Trash2 size={20} color="#78350F" style={styles.menuIcon} />
                        <Text style={styles.menuItemText}>Ma Corbeille</Text>
                    </TouchableOpacity>

                    {/* Section Rappel Quotidien */}
                    <View style={[styles.menuItem, { paddingVertical: 10, justifyContent: 'space-between' }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Bell size={20} color="#78350F" style={styles.menuIcon} />
                            <View>
                                <Text style={styles.menuItemText}>Rappel quotidien</Text>
                                {dailyReminderEnabled && (
                                    <Text style={{ fontSize: 12, color: '#A8A29E', marginTop: 2 }}>
                                        Chaque jour à {dailyReminderTime}
                                    </Text>
                                )}
                            </View>
                        </View>
                        <Switch
                            value={dailyReminderEnabled}
                            onValueChange={async (value) => {
                                if (value) {
                                    const [h, m] = dailyReminderTime.split(':').map(Number);
                                    const success = await scheduleRotatingDailyReminders(h, m);
                                    if (success) {
                                        setDailyReminderEnabled(true);
                                        await AsyncStorage.setItem('dailyReminderEnabled', 'true');
                                        showAlert('Rappel activé', `Tu recevras un rappel inspirant tous les jours à ${dailyReminderTime}.`, 'success');
                                    } else {
                                        setDailyReminderEnabled(false);
                                        await AsyncStorage.setItem('dailyReminderEnabled', 'false');
                                        showAlert('Permission requise', "Active les notifications dans les paramètres de ton téléphone pour recevoir les rappels.", 'error');
                                    }
                                } else {
                                    setDailyReminderEnabled(false);
                                    await AsyncStorage.setItem('dailyReminderEnabled', 'false');
                                    await cancelDailyReminder();
                                    showAlert('Rappel désactivé', 'Les rappels quotidiens ont été annulés.', 'info');
                                }
                            }}
                            trackColor={{ false: '#E7E5E4', true: '#D4A574' }}
                            thumbColor={dailyReminderEnabled ? '#78350F' : '#F5F5F4'}
                        />
                    </View>

                    {dailyReminderEnabled && (
                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingRight: 20, marginBottom: 12 }}>
                            <Text style={{ fontSize: 13, color: '#78350F', marginRight: 8 }}>Heure :</Text>

                            <TouchableOpacity
                                style={{ backgroundColor: '#F3EFEA', borderRadius: 6, paddingVertical: 6, paddingHorizontal: 12, width: 65, alignItems: 'center' }}
                                onPress={() => setShowTimePicker(true)}
                                activeOpacity={0.7}
                            >
                                <Text style={{ color: '#78350F', fontWeight: 'bold', fontSize: 14 }}>
                                    {dailyReminderTime}
                                </Text>
                            </TouchableOpacity>

                            <TimeWheelPickerModal
                                visible={showTimePicker}
                                onClose={() => setShowTimePicker(false)}
                                initialTime={dailyReminderTime}
                                onSave={handleTimeSave}
                            />
                        </View>
                    )}

                    {/* =================================================== */}
                    {/* 3ème SECTION : GESTION DU COMPTE / CONNEXION        */}
                    {/* =================================================== */}
                    <View style={[styles.separator, { marginVertical: 16 }]} />

                    {session?.user ? (
                        <>
                            <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
                                <LogOut size={20} color="#991B1B" style={styles.menuIcon} />
                                <Text style={[styles.menuItemText, { color: '#991B1B' }]}>Se déconnecter</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={[styles.menuItem, { borderTopWidth: 1, borderTopColor: '#fecaca', marginTop: 16 }]} onPress={handleDeleteAccount}>
                                <Trash2 size={20} color="#DC2626" style={styles.menuIcon} />
                                <Text style={[styles.menuItemText, { color: '#DC2626', fontWeight: 'bold' }]}>Supprimer mon compte</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TouchableOpacity
                                style={styles.authButton}
                                onPress={() => { onClose(); navigation.navigate('Auth', { initialMode: 'login' }); }}
                            >
                                <Text style={styles.authButtonText}>Se connecter</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.authButton, styles.authButtonOutline]}
                                onPress={() => { onClose(); navigation.navigate('Auth', { initialMode: 'signup' }); }}
                            >
                                <Text style={styles.authButtonOutlineText}>Créer un compte</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </ScrollView>

                {/* Footer avec interaction cachée */}
                <TouchableOpacity
                    style={styles.footer}
                    onPress={handleSecretClick}
                    activeOpacity={0.8}
                >
                    <Logo size={36} style={styles.footerLogo} variant="brand" />
                    <Text style={styles.footerText}>KeepYourSeed v1.0</Text>
                </TouchableOpacity>
            </Animated.View>

            {/* Modale de confirmation d'activation de la synchronisation automatique */}
            <Modal
                visible={showAutoSyncModal}
                transparent={true}
                animationType="fade"
                statusBarTranslucent={true}
                onRequestClose={handleCancelAutoSync}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <View style={styles.modalIconContainer}>
                            <CloudUpload size={30} color="#78350F" />
                        </View>
                        <Text style={styles.modalTitle}>Synchronisation Cloud</Text>
                        <Text style={styles.modalDescription}>
                            En activant cette option, toutes vos pensées vocales seront automatiquement sauvegardées dans votre espace Cloud privé dès leur enregistrement.
                        </Text>
                        <View style={styles.modalButtonsRow}>
                            <TouchableOpacity
                                style={styles.modalCancelButton}
                                onPress={handleCancelAutoSync}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.modalCancelButtonText}>Annuler</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirmButton}
                                onPress={handleConfirmAutoSync}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.modalConfirmButtonText}>Activer</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modale présentant les avantages de la création de compte */}
            <Modal
                visible={showAccountBenefitsModal}
                transparent={true}
                animationType="fade"
                statusBarTranslucent={true}
                onRequestClose={() => setShowAccountBenefitsModal(false)}
            >
                <Pressable style={styles.modalBackdrop} onPress={() => setShowAccountBenefitsModal(false)}>
                    <Pressable style={[styles.modalCard, styles.benefitsModalCard]} onPress={(e) => e.stopPropagation()}>
                        <View style={styles.benefitsHeaderRow}>
                            <Text style={styles.benefitsModalTitle}>Protège tes pensées</Text>
                            <Logo size={32} variant="brand" />
                        </View>

                        <Text style={styles.freeSubtitle}>Compte gratuit • 30 Mo inclus</Text>

                        <View style={styles.perksBox}>
                            {ACCOUNT_PERKS.map((perk, idx) => {
                                const PerkIcon = perk.icon;
                                return (
                                    <View key={idx} style={styles.perkRow}>
                                        <View style={styles.perkIconCircle}>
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

                        <View style={styles.modalButtonsRow}>
                            <TouchableOpacity
                                style={[styles.modalCancelButton, { flex: 0.85 }]}
                                onPress={() => setShowAccountBenefitsModal(false)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.modalCancelButtonText}>Plus tard</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalConfirmButton, { flex: 1.35, paddingHorizontal: 10 }]}
                                onPress={() => {
                                    setShowAccountBenefitsModal(false);
                                    onClose();
                                    navigation.navigate('Auth', { initialMode: 'signup' });
                                }}
                                activeOpacity={0.8}
                            >
                                <Text style={[styles.modalConfirmButtonText, { fontSize: 14 }]} numberOfLines={1}>Créer un compte</Text>
                            </TouchableOpacity>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999, elevation: 999 },
    overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
    overlayTouchable: { flex: 1 },
    drawer: { position: 'absolute', top: 0, left: 0, bottom: 0, width: DRAWER_WIDTH, backgroundColor: '#FAF7F2' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#D4A574' },
    headerTitleContainer: { flexDirection: 'row', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#292524' },
    closeButton: { padding: 4 },
    userInfoContainer: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20 },
    avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#78350F', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    avatarText: { color: '#ffffff', fontSize: 24, fontWeight: 'bold' },
    emailText: { fontSize: 14, color: '#78716C', marginBottom: 12 },
    separator: { height: 1, backgroundColor: '#D4A574', marginHorizontal: 20 },
    menuContainer: { flex: 1, paddingTop: 8 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 20 },
    menuIcon: { marginRight: 16 },
    menuItemTextDanger: { fontSize: 16, color: '#ef4444' },
    menuItemText: { fontSize: 16, color: '#292524' },
    footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#D4A574', alignItems: 'center' },
    footerLogo: { marginBottom: 6 },
    footerText: { fontSize: 12, color: '#78716C' },
    notConnectedText: { fontSize: 13, color: '#78716C', textAlign: 'center', lineHeight: 20, paddingBottom: 3 },
    info: {
        width: 19,
        height: 16,
        paddingLeft: 3,
        justifyContent: 'flex-end',
    },
    guestAvatar: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#F5F0E8',
        borderWidth: 2,
        borderColor: '#D4A574',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    guestHint: { fontSize: 14, color: '#A8A29E', textAlign: 'center', paddingHorizontal: 20, paddingVertical: 24, lineHeight: 20, fontStyle: 'italic' },
    authButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#78350F', marginHorizontal: 20, marginBottom: 12, paddingVertical: 14, borderRadius: 12 },
    authButtonText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
    authButtonOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#78350F' },
    authButtonOutlineText: { fontSize: 16, fontWeight: '600', color: '#78350F' },
    section: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#A8A29E',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    statsContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E8D5BF',
        // Shadow for premium look
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
            android: { elevation: 2 },
            web: { boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }
        })
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    statsLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#78350F',
    },
    statsValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#78350F',
    },
    progressBarBg: {
        height: 6,
        backgroundColor: '#F5F0E8',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 6,
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#D4A574',
    },
    statsSublabel: {
        fontSize: 12,
        color: '#A8A29E',
    },
    statsFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 2,
    },
    downloadBtnText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#D4A574',
        textDecorationLine: 'underline',
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(41, 37, 36, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        width: '100%',
        maxWidth: 320,
        backgroundColor: '#FAF7F2',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D4A574',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10 },
            android: { elevation: 8 },
            web: { boxShadow: '0 4px 16px rgba(41, 37, 36, 0.2)' },
        }),
    },
    modalIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FEF3C7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#292524',
        textAlign: 'center',
        marginBottom: 10,
    },
    modalDescription: {
        fontSize: 14,
        color: '#78716C',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 22,
    },
    modalButtonsRow: {
        flexDirection: 'row',
        width: '100%',
        gap: 12,
    },
    modalCancelButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#D4A574',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    modalCancelButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#78716C',
    },
    modalConfirmButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: '#78350F',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },
    modalConfirmButtonText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    benefitsModalCard: {
        maxWidth: 336,
        paddingVertical: 28,
        paddingHorizontal: 24,
    },
    benefitsHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    benefitsModalTitle: {
        fontSize: 19,
        fontWeight: 'bold',
        color: '#292524',
    },
    freeSubtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: '#78716C',
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 24,
    },
    perksBox: {
        width: '100%',
        gap: 14,
        marginBottom: 24,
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
        backgroundColor: '#F5F0E8',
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
});
