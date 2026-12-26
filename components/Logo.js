import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/**
 * Logo KeepYourSeed — Version Feuille
 * Basé sur icon.svg (feuille avec nervure centrale et graine)
 * 
 * Props:
 *   size     — taille du composant (default 100)
 *   color    — couleur de la feuille (default vert olive #4D7C0F)
 *   variant  — 'brand' (rempli) ou 'outline' (contour uniquement)
 *   style    — style additionnel sur le conteneur
 */
export default function Logo({ size = 100, color = '#4D7C0F', variant = 'solid', style = undefined }) {

    if (variant === 'brand') {
        return (
            <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
                <Svg width={size} height={size} viewBox="0 0 200 250" fill="none">
                    <Path
                        d="M176.69 15.98 C177.02 16.145 177.02 16.145 178.69 16.98 C179.152 23.376 178.022 29.225 176.752 35.48 C173.152 53.339 172.143 71.431 175.233 89.46 C176.811 101.611 176.264 113.295 172.69 124.98 C170.976 131.889 170.084 138.719 169.315 145.792 C166.975 164.751 160.532 181.581 147.69 195.98 C146.987 196.774 146.285 197.568 145.561 198.386 C127.052 218.18 104.208 226.633 78.69 232.98 C77.7 233.31 76.71 233.64 75.69 233.98 C71.69 234.02 67.69 234.023 63.69 233.98 C64.96 216.119 70.781 199.34 77.229 182.742 C78.235 180.152 79.207 177.55 80.151 174.937 C87.39 154.925 98.053 136.34 108.94 118.105 C112.102 112.803 114.992 107.47 117.69 101.918 C122.667 91.752 128.492 82.154 135.377 73.168 C136.141 72.116 136.904 71.064 137.69 69.98 C137.36 68.99 137.03 68 136.69 66.98 C124.769 79.443 114.769 93.342 105.69 107.98 C103.363 111.317 101.029 114.65 98.69 117.98 C78.183 147.832 60.413 183.254 53.565 219.105 C51.911 227.759 51.911 227.759 49.69 229.98 C39.977 215.841 34.765 200.251 29.69 183.98 C29.084 182.199 28.478 180.417 27.854 178.582 C21.322 158.311 20.848 140.759 32.065 122.48 C35.264 117.226 37.156 111.947 39.065 106.105 C51.642 68.629 91.683 52.875 125.69 38.98 C134.788 35.176 143.286 31.177 151.69 25.98 C153.742 24.918 155.805 23.877 157.877 22.855 C163.69 19.98 163.69 19.98 167.565 17.605 C170.69 15.98 170.69 15.98 176.69 15.98 Z"
                        fill="#587E18"
                    />
                    <Path
                        d="M127.69 154.98 C133.633 158.942 135.514 162.11 136.19 169.292 C135.616 175.826 134.563 177.727 129.69 181.98 C124.378 185.128 120.677 185.429 114.69 183.98 C109.377 179.729 106.895 177.405 106.315 170.542 C106.873 163.757 108.246 161.063 113.69 156.98 C119.132 155.166 122.113 154.37 127.69 154.98 Z"
                        fill="#A59068"
                    />
                </Svg>
            </View>
        );
    }


    const isOutline = variant === 'outline';

    return (
        <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
            <Svg width={size} height={size} viewBox="80 50 340 420" fill="none">

                {/* Forme principale de la feuille */}
                <Path
                    d="M166 450 C100 350 115 220 200 145 C260 92 340 68 395 62 C385 130 380 240 345 325 C305 422 225 455 188 448Z"
                    fill={isOutline ? 'transparent' : color}
                    stroke={isOutline ? color : 'none'}
                    strokeWidth={isOutline ? 20 : 0}
                    strokeLinejoin="round"
                />

                {/* Nervure centrale — effilée vers le haut en outline */}
                {isOutline ? (
                    <Path
                        d="M185 445 Q250 280 340 130 Q235 285 170 440 Z"
                        fill={color}
                    />
                ) : (
                    <Path
                        d="M178 448 Q245 280 340 135 Q220 295 158 446Z"
                        fill="#FAF7F2"
                    />
                )}

                {/* Graine */}
                <Path
                    d="M285 315 C305 310 320 325 315 340 C310 355 290 365 275 355 C260 345 265 320 285 315Z"
                    fill={isOutline ? 'transparent' : '#D4A574'}
                    stroke={isOutline ? '#D4A574' : 'none'}
                    strokeWidth={isOutline ? 12 : 0}
                />

            </Svg>
        </View>
    );
}