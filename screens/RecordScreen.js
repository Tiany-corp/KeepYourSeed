import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Text, TouchableOpacity, AppState } from 'react-native';
import SafeScreen from '../components/SafeScreen';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AppContext } from '../contexts/AppContext';
import useAudioRecorder from '../hooks/useAudioRecorder';
import { getDailyMemory, saveRecording, getPinnedThought, clearPinnedThought, getSeenDailyMemoryId, setSeenDailyMemoryId, clearDailyMemoriesCache } from '../services/storage';
import { uploadRecordingToCloud, saveRecordingToDatabase } from '../services/cloud';
import { syncAll } from '../services/sync';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import { useAlert } from '../contexts/AlertContext';
import { scheduleTimeCapsuleNotification } from '../hooks/usePushNotifications';
import { Flame } from 'lucide-react-native';

import AppHeader from '../components/AppHeader';
import Logo from '../components/Logo';
import RecordButton from '../components/RecordButton';
import TitleModal from '../components/TitleModal';
import Footer from '../components/Footer';
import PinnedThought from '../components/PinnedThought';

export default function RecordScreen() {
    const { session, setDrawerOpen, streakCount, updateStreak } = useContext(AppContext);
    const navigation = useNavigation();

    const { isRecording, duration, startRecording, stopRecording, formatDuration } = useAudioRecorder();
    const [dailyMemory, setDailyMemory] = useState(null);
    const [isMemoryLoading, setIsMemoryLoading] = useState(true);
    const [hasUnseenMemory, setHasUnseenMemory] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // --- État pour la modale de titre ---
    const [showTitleModal, setShowTitleModal] = useState(false);
    const [pendingRecording, setPendingRecording] = useState(null);
    const [recordingMode, setRecordingMode] = useState('note'); // 'note' | 'message'

    // --- Pensée épinglée ---
    const [pinnedThought, setPinnedThoughtState] = useState(null);
    const [recordingParentId, setRecordingParentId] = useState(null);
    const audioPlayer = useAudioPlayer();
    const { showAlert } = useAlert();
    const isFetchingMemory = useRef(false);

    useEffect(() => {
        if (!isFetchingMemory.current) {
            isFetchingMemory.current = true;
            setIsMemoryLoading(true);
            const userId = session?.user?.id || null;
            getDailyMemory(userId).then(memory => {
                setDailyMemory(memory);
                setIsMemoryLoading(false);
                isFetchingMemory.current = false;
            }).catch(() => {
                setIsMemoryLoading(false);
                isFetchingMemory.current = false;
            });
        }
    }, [session]);

    // --- AUTO-SAUVEGARDE EN ARRIÈRE-PLAN ---
    useEffect(() => {
        const subscription = AppState.addEventListener('change', async nextAppState => {
            if (nextAppState.match(/inactive|background/) && isRecording) {
                console.log("[Auto-Save] L'application passe en arrière-plan, sauvegarde automatique en cours...");
                const uri = await stopRecording();
                if (uri) {
                    const recordingId = Date.now().toString();
                    const defaultTitle = `Auto-save ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                    const timestamp = new Date().toISOString();

                    const newRecording = {
                        id: recordingId,
                        localUri: uri,
                        remoteUrl: null,
                        status: 'pending',
                        date: timestamp,
                        updatedAt: timestamp,
                        duration: duration || 1,
                        title: defaultTitle,
                        type: recordingMode || 'note',
                        deliverDate: null,
                        tags: [],
                        parentId: recordingParentId || null,
                    };

                    await saveRecording(newRecording);
                    updateStreak();

                    setPendingRecording(null);
                    setShowTitleModal(false);
                    setRecordingParentId(null);

                    showAlert("Auto-sauvegarde", "Ton application s'est coupé au milieu de l'enregistrement. \n\n Ton audio a donc été sauvegardé automatiquement dès que tu a quitté l'appli.", "success");
                }
            }
        });

        return () => {
            subscription.remove();
        };
    }, [isRecording, duration, recordingMode, recordingParentId, stopRecording, updateStreak, showAlert]);

    useEffect(() => {
        let cancelled = false;
        const syncSeenState = async () => {
            if (!dailyMemory?.id) {
                if (!cancelled) setHasUnseenMemory(false);
                return;
            }
            const seenId = await getSeenDailyMemoryId(session?.user?.id);
            if (!cancelled) {
                // Un message est considéré non vu si seenId est vide OU s'il ne correspond pas à la pensée actuelle
                const isUnseen = !seenId || String(seenId) !== String(dailyMemory.id);
                setHasUnseenMemory(isUnseen);
            }
        };
        syncSeenState();
        return () => {
            cancelled = true;
        };
    }, [dailyMemory?.id, session?.user?.id]);

    // Re-charger la pensée épinglée et les infos clés à chaque retour sur l'écran
    useFocusEffect(
        useCallback(() => {
            getPinnedThought().then(setPinnedThoughtState);

            if (!isFetchingMemory.current) {
                isFetchingMemory.current = true;
                const userId = session?.user?.id || null;
                getDailyMemory(userId).then(async (memory) => {
                    setDailyMemory(memory);
                    isFetchingMemory.current = false;

                    // Rafraîchir aussi le statut "vu" pour le badge
                    if (memory) {
                        const seenId = await getSeenDailyMemoryId(userId);
                        setHasUnseenMemory(!seenId || String(seenId) !== String(memory.id));
                    } else {
                        setHasUnseenMemory(false);
                    }
                }).catch(() => {
                    isFetchingMemory.current = false;
                });
            }
        }, [session?.user])
    );

    // --- ÉTAPE 1 : RecordButton a fini → on ouvre la modale ---
    const handleRecordingComplete = (uri, recordedDuration) => {
        const recordingId = Date.now().toString();
        const defaultTitle = `Note ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

        setPendingRecording({ uri, duration: recordedDuration, id: recordingId, defaultTitle, parentId: recordingParentId });
        setShowTitleModal(true);
        setRecordingParentId(null);
    };

    // --- Long press sur la pensée épinglée → enregistrer un enfant ---
    const handlePinnedLongPress = () => {
        if (pinnedThought) {
            setRecordingParentId(pinnedThought.id);
            setRecordingMode('note');
            startRecording();
        }
    };

    const handleUnpin = async () => {
        await clearPinnedThought();
        setPinnedThoughtState(null);
    };

    // --- ÉTAPE 2 : L'user a confirmé le titre → on sauvegarde tout ---
    const handleTitleConfirm = async (title, type = 'note', deliverDate = null, tags = []) => {
        setShowTitleModal(false);
        if (!pendingRecording) return;

        const { uri, duration: recDuration, id: recordingId } = pendingRecording;

        const timestamp = new Date().toISOString();
        const newRecording = {
            id: recordingId,
            localUri: uri,
            remoteUrl: null,
            status: 'pending',
            date: timestamp,
            updatedAt: timestamp,
            duration: recDuration,
            title: title,
            type: type,
            deliverDate: deliverDate,
            tags: tags,
            parentId: pendingRecording.parentId || null,
        };

        await saveRecording(newRecording);

        if (type === 'message' && deliverDate) {
            scheduleTimeCapsuleNotification(title, deliverDate, recordingId);

            // On vérifie si c'est pour aujourd'hui. Si oui, on vide le cache pour forcer 
            // son affichage immédiat (ou dès que l'heure sera passée) dans l'historique en haut.
            const todayStr = new Date().toISOString().split('T')[0];
            if (deliverDate.split('T')[0] === todayStr) {
                await clearDailyMemoriesCache();
            }
        }

        // Mettre à jour la streak dynamiquement après un nouvel enregistrement
        updateStreak();

        // Synchronisation complète silencieuse en arrière-plan (Push + Pull)
        if (session?.user) {
            syncAll(session.user.id, false).then(() => {
                // Notifier les autres écrans si nécessaire
            });
        }

        showAlert("Sauvegardé", "Ta pensée a été enregistrée.", "success");

        setPendingRecording(null);
    };

    const handleTitleCancel = () => {
        setShowTitleModal(false);
        setPendingRecording(null);
    };

    const handleGoToHistory = () => {
        navigation.navigate('History');
    };

    // Format de la date (ex: "5 mars", sans l'année pour alléger)
    const formattedDate = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

    // Composant titre personnalisé : Juste la Date élégante au centre
    const CustomHeaderTitle = (
        <View style={styles.headerTitleContainer}>
            <Text style={styles.pageTitle}>Aujourd'hui, {capitalizedDate}</Text>
        </View>
    );

    // Icône Historique personnalisée avec la graine et le badge numéroté
    // Couleur marron (#78350F) pour équilibrer avec le menu hamburger à gauche
    const HistoryButton = (
        <TouchableOpacity onPress={handleGoToHistory} style={styles.historyButton}>
            <Logo size={35} color="#78350F" variant="outline" />
            {hasUnseenMemory && !isMemoryLoading && (
                <View style={styles.historyBadge}>
                    <Text style={styles.historyBadgeText}>1</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeScreen style={styles.safeArea}>
            <AppHeader
                title={CustomHeaderTitle}
                showLogo={false}
                rightContent={HistoryButton}
                onOpenSettings={() => setDrawerOpen(true)}
            />

            <View style={styles.mainContent}>
                {/* Le titre est reparti dans le header ! */}
                {pinnedThought ? (
                    <PinnedThought
                        thought={pinnedThought}
                        onLongPress={handlePinnedLongPress}
                        onUnpin={handleUnpin}
                        isRecording={isRecording && recordingParentId != null}
                    />
                ) : (
                    <View />
                )}

                <View style={styles.zone2Container}>
                    {isUploading ? (
                        <ActivityIndicator size="large" color="#78350F" />
                    ) : (
                        <RecordButton
                            isRecording={isRecording}
                            duration={duration}
                            formatDuration={formatDuration}
                            startRecording={startRecording}
                            stopRecording={stopRecording}
                            onRecordingComplete={handleRecordingComplete}
                            onModeChange={setRecordingMode}
                        />
                    )}
                </View>

                <View />
            </View>

            <Footer session={session} isRecording={isRecording} streakCount={streakCount} />

            {/* Modale de titre après enregistrement */}
            <TitleModal
                visible={showTitleModal}
                defaultTitle={pendingRecording?.defaultTitle || ''}
                initialMode={recordingMode}
                recordingDuration={pendingRecording?.duration || 0}
                onConfirm={handleTitleConfirm}
                onCancel={handleTitleCancel}
            />
        </SafeScreen>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FAF7F2', width: '100%' },
    mainContent: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, width: '100%', maxWidth: 760, alignSelf: 'center' },
    zone2Container: { alignItems: 'center', width: '100%' },
    headerTitleContainer: { alignItems: 'center', justifyContent: 'center' },
    pageTitle: { fontSize: 20, fontWeight: '700', color: '#78350F', letterSpacing: -0.5 },
    // Header History Styles
    historyButton: { padding: 4, position: 'relative', top: -2 }, // top -2 to perfectly center visually
    historyBadge: { position: 'absolute', top: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#D97706', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FAF7F2' },
    historyBadgeText: { color: '#FFFFFF', fontSize: 8, fontWeight: '800', textAlign: 'center', lineHeight: 10 },
});
