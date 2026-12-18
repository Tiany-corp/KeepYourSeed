import React from 'react';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SAFE_AREA_EDGES = Platform.OS === 'ios' ? ['top', 'bottom'] : [];

/**
 * Conteneur d'écran avec gestion synchrone des marges Safe Area sur iOS
 * (évite le saut vertical de SafeAreaView natif lors des transitions)
 * tout en conservant le comportement existant sur Android et Web.
 */
export default function SafeScreen({ children, style, edges = SAFE_AREA_EDGES, ...props }) {
    return (
        <SafeAreaView style={style} edges={edges} {...props}>
            {children}
        </SafeAreaView>
    );
}
