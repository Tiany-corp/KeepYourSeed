import React from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SAFE_AREA_EDGES = Platform.OS === 'ios' ? ['top', 'bottom'] : [];

/**
 * Conteneur d'écran avec marges Safe Area synchrones via useSafeAreaInsets() sur iOS
 * (évite le saut vertical de SafeAreaView lors du montage d'un nouvel écran)
 * tout en conservant le comportement existant sur Android et Web.
 */
export default function SafeScreen({ children, style, edges = SAFE_AREA_EDGES, ...props }) {
    const insets = useSafeAreaInsets();
    const safeStyle = edges.length > 0 ? {
        paddingTop: edges.includes('top') ? insets.top : 0,
        paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        paddingLeft: edges.includes('left') ? insets.left : 0,
        paddingRight: edges.includes('right') ? insets.right : 0,
    } : null;

    return (
        <View style={[style, safeStyle]} {...props}>
            {children}
        </View>
    );
}
