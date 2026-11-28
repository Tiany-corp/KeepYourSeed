import React, { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { createAudioPlayer } from 'expo-audio';
import { getAudioSource, waterTree } from '../services/storage';
import { configureAudioSession } from '../utils/audioHelper';

// --- Contexte global du lecteur audio ---
const AudioPlayerContext = createContext(null);
// --- Contexte isolé pour la progression (évite les re-rendus massifs de la liste) ---
const AudioPlayerProgressContext = createContext(0);

/**
 * Hook pour accéder au contrôleur du lecteur (play, pause, currentTrack, etc).
 */
export const useAudioPlayer = () => {
    const ctx = useContext(AudioPlayerContext);
    if (!ctx) throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
    return ctx;
};

/**
 * Hook spécial pour la barre de progression (mis à jour fréquemment).
 */
export const useAudioProgress = () => { // Il sert à renvoyer 
    return useContext(AudioPlayerProgressContext); //
};

export function AudioPlayerProvider({ children }) {
    // Le lecteur persistant unique (Native)
    const player = useMemo(() => createAudioPlayer(null), []);
    
    // Suivi de l'état "Métier" (quel morceau, est-ce en pause ?)
    const [currentTrack, setCurrentTrack] = useState(null);
    const [loadingTrackId, setLoadingTrackId] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    // Synchronisation simple de l'état isPlaying depuis l'objet player
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const durationRef = useRef(0);
    const [position, setPosition] = useState(0);
    const positionRef = useRef(0);
    
    // Ref pour contrer la latence du bridge (Optimistic UI ultra robuste)
    const intentionalPlay = useRef(false);

    const openModal = useCallback(() => setModalVisible(true), []);
    const closeModal = useCallback(() => setModalVisible(false), []);

    // Nettoyage impératif lors de la destruction du provider
    useEffect(() => {
        return () => {
            player.release();
        };
    }, [player]);

    // Configuration de la lecture audio en arrière-plan (Android & iOS)
    useEffect(() => {
        configureAudioSession({ allowsRecording: false }).catch(err => {
            console.warn('Erreur configuration setAudioModeAsync:', err);
        });
    }, []);

    // Écoute des changements d'état du player natif
    useEffect(() => {
        const sub = player.addListener('playbackStatusUpdate', (status) => {
            if (!status) return;
            
            // Si on a l'intention de jouer, on force l'icône sur Pause (isPlaying = true)
            // pour masquer les événements "playing: false" que le natif émet quand il vide son buffer
            if (intentionalPlay.current) {
                setIsPlaying(true);
            } else {
                setIsPlaying(status.playing);
            }
            
            // Met à jour la durée (quand elle est disponible) : expo-audio renvoie des SECONDES, on repasse en MS
            if (status.isLoaded && status.duration) {
                const newDuration = Math.floor(status.duration * 1000);
                setDuration(prev => Math.abs(prev - newDuration) > 50 ? newDuration : prev);
                durationRef.current = newDuration;
            }
            const newPos = Math.floor((status.currentTime || 0) * 1000);
            setPosition(newPos);
            positionRef.current = newPos;
            
            if (status.didJustFinish) {
                intentionalPlay.current = false;
                setIsPlaying(false);
                setPosition(durationRef.current);
                positionRef.current = durationRef.current;
                try {
                    if (typeof player.clearLockScreenControls === 'function') {
                        player.clearLockScreenControls();
                    }
                } catch (_) {}
            }
        });

        return () => {
            sub.remove();
        };
    }, [player]);

    // --- Jouer un enregistrement ---
    const play = useCallback(async (recording) => {
        if (!recording) return;

        // Si on change de morceau, on active l'état de chargement immédiatement
        if (currentTrack?.id !== recording.id) {
            setLoadingTrackId(recording.id);
        }

        // Optimistic UI : On fixe l'intention
        intentionalPlay.current = true;
        setIsPlaying(true);
        setCurrentTrack(recording);
        
        // 💧 Arrosage organique de l'arbre
        waterTree(recording);

        if (currentTrack?.id === recording.id) {
            await configureAudioSession({ allowsRecording: false }).catch(() => {});
            player.play();
            try {
                if (typeof player.setActiveForLockScreen === 'function') {
                    player.setActiveForLockScreen(true, {
                        title: recording.title || 'Note vocale',
                        artist: 'KeepYourSeed',
                    });
                }
            } catch (_) {}
            setLoadingTrackId(null);
            return;
        }

        try {
            const source = await getAudioSource(recording);
            if (!source) {
                intentionalPlay.current = false;
                setIsPlaying(false);
                setLoadingTrackId(null);
                return;
            }
            
            // ZAPPING INSTANTANÉ
            await configureAudioSession({ allowsRecording: false }).catch(() => {});
            player.replace(source);
            player.play();
            try {
                if (typeof player.setActiveForLockScreen === 'function') {
                    player.setActiveForLockScreen(true, {
                        title: recording.title || 'Note vocale',
                        artist: 'KeepYourSeed',
                    });
                }
            } catch (_) {}
        } catch (e) {
            intentionalPlay.current = false;
            setIsPlaying(false);
            console.error('Erreur expo-audio play:', e);
        } finally {
            setLoadingTrackId(null);
        }
    }, [currentTrack, player]);

    const pause = useCallback(() => {
        intentionalPlay.current = false;
        setIsPlaying(false);
        player.pause();
    }, [player]);

    const toggle = useCallback(async (recording) => {
        // Switch vers un nouvel audio
        if (recording && recording.id !== currentTrack?.id) {
            return play(recording);
        }

        // Toggle l'audio actuel
        if (player.playing) {
            pause();
        } else {
            // Si fini (ou réinitialisé à 0 par l'événement de fin), on rembobine avant de lire
            if ((positionRef.current >= durationRef.current && durationRef.current > 0) || positionRef.current === 0) {
                player.seekTo(0);
            }
            await configureAudioSession({ allowsRecording: false }).catch(() => {});
            player.play();
        }
    }, [currentTrack, player, play, pause]);

    const stop = useCallback(() => {
        // Mettre à jour les états JS *avant* la commande native au cas où elle throw (Android)
        setCurrentTrack(null);
        setModalVisible(false);
        try {
            if (typeof player.clearLockScreenControls === 'function') {
                player.clearLockScreenControls();
            }
            player.pause();
        } catch (error) {
            console.log('stop() player error (ignored):', error);
        }
    }, [player]);

    const seekTo = useCallback((positionMillis) => {
        // expo-audio s'attend à recevoir des secondes
        player.seekTo(positionMillis / 1000);
    }, [player]);

    const value = useMemo(() => ({
        currentTrack,
        loadingTrackId,
        isPlaying,
        duration,
        modalVisible,
        play,
        pause,
        toggle,
        stop,
        seekTo,
        openModal,
        closeModal,
    }), [
        currentTrack, 
        loadingTrackId, 
        isPlaying, 
        duration, 
        modalVisible, 
        play, 
        pause, 
        toggle, 
        stop, 
        seekTo, 
        openModal, 
        closeModal
    ]);

    return (
        <AudioPlayerContext.Provider value={value}>
            <AudioPlayerProgressContext.Provider value={position}>
                {children}
            </AudioPlayerProgressContext.Provider>
        </AudioPlayerContext.Provider>
    );
}
