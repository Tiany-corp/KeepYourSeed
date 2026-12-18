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
 *   variant  — 'solid' (rempli) ou 'outline' (contour uniquement)
 *   style    — style additionnel sur le conteneur
 */
export default function Logo({ size = 100, color = '#4D7C0F', variant = 'solid', style = undefined }) {

    if (variant === 'brand') {
        return (
            <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
                <Svg width={size} height={size} viewBox="155 92 170 228" fill="none">
                    <Path
                        d="M0 0 C0.33 0.165 0.33 0.165 2 1 C2.462118 7.396298 1.332455 13.245131 0.0625 19.5 C-3.537624 37.358678 -4.547177 55.450914 -1.457031 73.480469 C0.120813 85.631214 -0.42589 97.315411 -4 109 C-5.714151 115.909347 -6.605673 122.73922 -7.375 129.8125 C-9.7146 148.771329 -16.157984 165.601376 -29 180 C-29.702539 180.794062 -30.405078 181.588125 -31.128906 182.40625 C-49.63843 202.199852 -72.481873 210.652665 -98 217 C-98.99 217.33 -99.98 217.66 -101 218 C-104.999796 218.040402 -109.000231 218.043008 -113 218 C-111.729787 200.139255 -105.909157 183.359912 -99.460938 166.761719 C-98.455266 164.17225 -97.483119 161.569593 -96.539062 158.957031 C-89.300135 138.944651 -78.637354 120.36006 -67.75 102.125 C-64.587819 96.822807 -61.697967 91.489916 -59 85.9375 C-54.023187 75.772309 -48.198138 66.173841 -41.3125 57.1875 C-40.549375 56.135625 -39.78625 55.08375 -39 54 C-39.33 53.01 -39.66 52.02 -40 51 C-51.921003 63.462867 -61.920998 77.362425 -71 92 C-73.327435 95.337454 -75.661349 98.670395 -78 102 C-98.506739 131.852433 -116.277013 167.273776 -123.125 203.125 C-124.779297 211.779297 -124.779297 211.779297 -127 214 C-136.7128 199.860569 -141.924573 184.270607 -147 168 C-147.605859 166.218516 -148.211719 164.437031 -148.835938 162.601562 C-155.367942 142.330881 -155.841729 124.779113 -144.625 106.5 C-141.425684 101.245951 -139.534195 95.967491 -137.625 90.125 C-125.048284 52.648642 -85.006971 36.895322 -51 23 C-41.902044 19.196386 -33.404139 15.197297 -25 10 C-22.947814 8.938159 -20.884788 7.897056 -18.8125 6.875 C-13 4 -13 4 -9.125 1.625 C-6 0 -6 0 0 0 Z"
                        fill="#587E18"
                        transform="translate(380, 96)"
                    />
                    <Path
                        d="M0 0 C5.943139 3.962093 7.823979 7.129774 8.5 14.3125 C7.925609 20.846199 6.872836 22.747343 2 27 C-3.311752 30.147705 -7.012632 30.448557 -13 29 C-18.313363 24.749309 -20.795056 22.425172 -21.375 15.5625 C-20.817317 8.777361 -19.444373 6.083279 -14 2 C-8.557626 0.185875 -5.576763 -0.609958 0 0 Z"
                        fill="#A59068"
                        transform="translate(331, 235)"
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
