# Journal des Déploiements (EAS)

Ce fichier garde la trace des déploiements OTA effectués via Expo Application Services (EAS Update).

> [!NOTE]
> L'application actuellement installée sur le téléphone de test est configurée pour écouter la branche **`preview`**. Toutes les mises à jour de test doivent donc être déployées sur cette branche.

## 26 Décembre 2026

### 🚀 Déploiement Production OTA (Logo SVG normalisé, Centrage SignUp & Version V1.0.0)
- **Branche cible :** `production` (commande: `npx eas update --branch production --platform all --message "Normalisation Logo SVG, centrage SignUp et version V1.0.0" --non-interactive`)
- **Plateformes :** `android`, `ios` (Runtime Version : `1.0.0`)
- **Message :** `Normalisation Logo SVG, centrage SignUp et version V1.0.0`
- **Commit :** `283ea73`
- **Update Group ID :** `46ad4361-6aa8-4f2c-844c-bb250341f2fc`
- **Android Update ID :** `01a2b487-edbf-7f6c-a1ef-8f1a1564f7fc`
- **iOS Update ID :** `01a2b487-edbf-7bff-99fc-cda70d11ef27`
- **Lien du dashboard :** [Update 46ad4361](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/46ad4361-6aa8-4f2c-844c-bb250341f2fc)
- **Modifications principales :**
  - **Logo SVG (`Logo.js`) :** Normalisation des tracés en coordonnées positives (`viewBox="0 0 200 250"`) sans `transform="translate(...)"` pour corriger la découpe à gauche sur Web.
  - **Écran d'inscription (`SignUpScreen.js`) :** Centrage horizontal de l'en-tête (`Créer un compte (i) + Logo`) sur Web et tablette.
  - **Pied de page (`Footer.jsx`) :** Affichage unifié de la version `(V1.0.0)`.

### 🚀 Déploiement Preview OTA (Logo SVG normalisé, Centrage SignUp & Version V1.0.0)
- **Branche cible :** `preview` (commande: `npx eas update --branch preview --platform all --message "Normalisation Logo SVG, centrage SignUp et version V1.0.0" --non-interactive`)
- **Plateformes :** `android`, `ios` (Runtime Version : `1.0.0`)
- **Message :** `Normalisation Logo SVG, centrage SignUp et version V1.0.0`
- **Commit :** `283ea73`
- **Update Group ID :** `14843c8d-b1c3-4602-bf97-4b650060702d`
- **Android Update ID :** `01a2b483-fa34-7522-87bc-6cc0895c7dea`
- **iOS Update ID :** `01a2b483-fa34-70a0-af4f-9fb9ea8aba2e`
- **Lien du dashboard :** [Update 14843c8d](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/14843c8d-b1c3-4602-bf97-4b650060702d)
- **Modifications principales :** Mêmes modifications que la mise à jour `production` ci-dessus (`283ea73`).

### 🚀 Déploiement Preview OTA (Layout Responsive, Logo SVG, Google OAuth, CGU & Recherche)
- **Branche cible :** `preview` (commande: `eas update --branch preview --platform all --message "Layout responsive tablette/web, logo SVG, Google OAuth, CGU et barre de recherche"`)
- **Plateformes :** `android`, `ios` (Runtime Version : `1.0.0`)
- **Message :** `Layout responsive tablette/web, logo SVG, Google OAuth, CGU et barre de recherche`
- **Commit :** `8018c9c`
- **Update Group ID :** `fc78080b-6e11-46d7-b06a-c5c6357dde94`
- **Android Update ID :** `01a2b476-8e1f-7f9c-91fe-717e548586ec`
- **iOS Update ID :** `01a2b476-8e1f-78e6-bbdd-43cdd528afc8`
- **Lien du dashboard :** [Update fc78080b](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/fc78080b-6e11-46d7-b06a-c5c6357dde94)
- **Modifications principales :**
  - **Layout responsive tablette/web :** Adaptation pleine largeur sur `App.js`, `RecordScreen`, `GardenScreen`, `HistoryScreen`, `TrashScreen`, `RecordButton`, `AudioPlayer`, `Footer` et `SearchModal`.
  - **Logo & Auth (`Logo.js`, `GoogleLogo.jsx`, `googleAuth.js`, `LoginScreen.js`, `SignUpScreen.js`) :** Correction du `viewBox` du logo, ajout du logo Google SVG, correction du blocage lors de l'annulation OAuth Google et refonte des écrans de connexion/inscription.
  - **CGU / Confidentialité (`TermsScreen.js`, `SettingsDrawer.js`) :** Contenu complet des conditions d'utilisation et politique de confidentialité + lien depuis le tiroir de paramètres.
  - **Recherche & Étiquettes (`TagFilterBar.jsx`, `SearchModal.jsx`, `HistoryScreen.js`) :** Harmonisation de la hauteur des modales et de la barre de recherche/filtre en ligne.

## 28 Novembre 2026

### 🚀 Déploiement Production OTA iOS (Fix Enregistrement Audio iOS)
- **Branche cible :** `production` (commande: `eas update --branch production --platform ios --message "Fix enregistrement audio iOS"`)
- **Plateforme :** `ios` (Runtime Version : `1.0.0`)
- **Message :** `Fix enregistrement audio iOS`
- **Commit :** `27db271`
- **Update Group ID :** `f65fd04f-63c4-4704-9059-d874077268ad`
- **Lien du dashboard :** [Update f65fd04f](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/f65fd04f-63c4-4704-9059-d874077268ad)
- **Modifications principales :**
  - **Helper session audio (`utils/audioHelper.js`) :** Ajout de `configureAudioSession({ allowsRecording })` autour de `setAudioModeAsync` pour piloter la catégorie `AVAudioSession` sur iOS.
  - **Enregistrement audio (`hooks/useAudioRecorder.js`) :** Activation de `allowsRecording: true` avant `prepareToRecordAsync()` et `record()`, restauration à `false` dans le `finally` de `stopRecording()` et affichage d'une alerte en cas d'échec.
  - **Lecteur audio (`contexts/AudioPlayerContext.js`) :** Appel de `configureAudioSession({ allowsRecording: false })` au montage et avant `player.play()` dans `play()` et `toggle()` pour restaurer la sortie sur le haut-parleur principal.

## 15 Novembre 2026

### 🚀 Déploiement Production OTA (Gestion Étiquettes, Fix Modale & Notifications)
- **Branche cible :** `production` (commande: `eas update --branch production`)
- **Message :** `Production: Gestion etiquettes, fix modale et notifications`
- **Commit :** `6995080`
- **Update Group ID :** `04909be2-f1c6-4611-9648-29bb97d226ba`
- **Android Update ID :** `01a1dfe4-0d5b-75e4-8799-83b019005a2a`
- **iOS Update ID :** `01a1dfe4-0d5b-794f-b489-e32c47ff970e`
- **Lien du dashboard :** [Update 04909be2](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/04909be2-f1c6-4611-9648-29bb97d226ba)
- **Modifications principales en Production :**
  - **Gestion des étiquettes (`TagFilterBar.jsx`) :** Déploiement du bouton « Gérer », création, édition et suppression de thèmes personnalisés.
  - **Correction du fond sombre (`TitleModal.jsx`) :** Élimination du clignotement / flash d'arrière-plan lors du repli du clavier sur Android.
  - **Messages de notification (`usePushNotifications.js`) :** Enrichissement des rappels et messages inspirants quotidiens.

## 11 Novembre 2026

### 🚀 Fix Overlay Clignotement TitleModal & TagFilterBar
- **Branche cible :** `preview` (commande: `eas update --branch preview`)
- **Message :** `Fix overlay clignotement TitleModal et TagFilterBar`
- **Commit :** `21cfab7`
- **Update Group ID :** `adce439d-bd1d-433a-988f-e714a8adddd1`
- **Lien du dashboard :** [Update adce439d](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/adce439d-bd1d-433a-988f-e714a8adddd1)
- **Modifications principales :**
  - **Correction du clignotement du fond sombre (`TitleModal.jsx`) :** Sortie de `<View style={styles.overlayBackground} />` hors du `KeyboardAvoidingView` directement à la racine de la `Modal` pour garantir un voile sombre opaque couvrant 100% de l'écran lors du repli du clavier sur Android.

## 6 Novembre 2026

### 📦 Build Production Google Play Store AAB v6 (Fix Écran Blanc & Adaptive Icon)
- **Profil :** `production`
- **Application ID :** `com.tianyr.keepyourseeds`
- **Nom de l'application :** `Keep Your Seeds` (avec espaces)
- **Version :** `1.0.0` (Version code: `6`)
- **Lien du dashboard :** [Build 578ed034](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/builds/578ed034-5237-4d2b-87c8-afd2dfd6da67)
- **Fichier AAB :** [Télécharger l'AAB v6](https://expo.dev/artifacts/eas/iKECJzPtPO7Z4rtfjn8NQXUhWp674p2aSuqBb4Cx6dc.aab)
- **Correctifs majeurs dans ce build :**
  - **Correction du White Screen (Crash au démarrage) :** Injection automatique des variables d'environnement Supabase (`EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY`) dans le profil de production EAS et ajout de fallbacks dans `services/supabase.js`.
  - **Correction du Logo Android (Rognage) :** Nouvelle icône adaptative (`assets/adaptive-icon.png`) avec feuille redimensionnée à 56% pour respecter la zone de sécurité circulaire/squircle Android.
  - **Nom officiel sous l'icône :** `Keep Your Seeds` avec espaces naturels pour un affichage propre sans césure artificielle.

## 5 Novembre 2026

### 📦 Build Production Google Play Store AAB v5 (KeepYourSeeds)
- **Profil :** `production`
- **Application ID :** `com.tianyr.keepyourseeds`
- **Nom de l'application :** `KeepYourSeeds`
- **Version :** `1.0.0` (Version code: `5`)
- **Lien du dashboard :** [Build e95c7222](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/builds/e95c7222-c064-4043-ad14-b2726a680628)
- **Fichier AAB :** [Télécharger l'AAB v5](https://expo.dev/artifacts/eas/mtnhao52ZCkM5iSU_x6LVr3qiBtiP_Naip1Y13V0Rzc.aab)
- **Inclus dans ce build :**
  - Renommage officiel de l'application en **KeepYourSeeds**.
  - Nouveau libellé du bouton : **« Garder une pensée »**.
  - Lecture audio en arrière-plan avec commandes lockscreen/notification.
  - Harmonisation complète des icônes Cloud dans le tiroir de paramètres.

## 1 Novembre 2026

### 🚀 Harmonisation Icônes Cloud & Audio Background
- **Branche cible :** `preview` (commande: `eas update --branch preview`)
- **Message :** `Harmonisation icones cloud et audio background`
- **Lien du dashboard :** [Update be486609](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/be486609-9878-4248-a7e4-4c7bef8083ae)
- **Modifications principales :**
  - **Audio en arrière-plan :** Intégration de `setAudioModeAsync({ shouldPlayInBackground: true })` et commandes lockscreen/notification (`setActiveForLockScreen`).
  - **Harmonisation des icônes Cloud (`SettingsDrawer.js`) :**
    - Sauvegarde auto active : icône `Cloud` en vert émeraude (`#10B981`), identique à l'historique.
    - Sauvegarde auto inactive : icône `CloudOff` en gris (`#78716C`) avec opacité adoucie.
    - Stockage cloud : icône `Cloud` marron en mode contour (sans remplissage).

## 31 Octobre 2026

### 📦 Build Production Google Play Store AAB v4
- **Profil :** `production`
- **Application ID :** `com.tianyr.keepyourseeds`
- **Version :** `1.0.0` (Version code: `4`)
- **Commit :** `3cea58c`
- **Fichier AAB :** [Télécharger l'AAB v4](https://expo.dev/artifacts/eas/EJXrCKcAmcfvVE1sGl5i8PW134UOEh0ZAJKaCvzyV4I.aab)

### 📦 Build Production Google Play Store (AAB v3)
- **Profil :** `production` (commande: `eas build --platform android --profile production`)
- **Canal OTA associé :** `production`
- **Application ID (Package) :** `com.tianyr.keepyourseeds`
- **Version :** `1.0.0` (Version code: `3`)
- **Signature :** Signature avec la clé d'importation Play Store officielle (`SHA1: B9:36:C2:87:9A:60:E1:FA:BF:64:99:FF:8D:32:DB:69:B3:D9:F9:DD`)
- **Lien du dashboard :** [Build 4efe26f8](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/builds/4efe26f8-73bc-4d58-b1ca-a2454ebfab4e)
- **Fichier AAB :** [Télécharger l'AAB v3](https://expo.dev/artifacts/eas/sAEySTz5jgvWlfq_3xnVNe5-TIzPU77TSMnFO3-NkF0.aab)
- **Statut Play Console :** Validé et importé avec succès sur la Google Play Console.




## 24 Octobre 2026

### 🚀 Optimisations Tiroir Paramètres & Section Cloud
- **Branche cible :** `preview` (commande: `eas update --branch preview`)
- **Message de commit/update :** `SettingsDrawer: fluidite, ratio Mo/Go, icones cloud et activation TreeDetail`
- **Lien du dashboard :** [Update d6f93758](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/d6f93758-e256-40fb-bbee-c123637e6b85)
- **Modifications principales :**
  - **Fluidité & Performance :** Utilisation de `useNativeDriver` sur les animations du tiroir et différé de `loadStorageStats` via `InteractionManager.runAfterInteractions` pour éliminer les saccades.
  - **Section Cloud :**
    - Ratio de stockage formaté proprement sur une seule unité (`1.2 / 30 Mo` ou `X / Y Go`) pour éviter toute collision textuelle.
    - Icône `Cloud` en mode rempli pour le stockage cloud.
    - Icône `CloudSync` en vert (`#15803d`) avec libellé « Sauvegarde Auto » quand la synchronisation automatique est active (et `CloudOff` si inactive).
    - Icône `CloudUpload` pour le bouton « Enregistrer dans le cloud ».
    - Modal de confirmation explicite lors de l'activation de la sauvegarde Cloud.
  - **TreeDetailScreen :** Connexion du bouton paramètres dans l'en-tête pour permettre l'ouverture du tiroir depuis la vue d'un arbre.

## 19 Août 2026

### 🎨 Refonte Design : Vocaux Parents
- **Branche cible :** `preview` (commande: `eas update --branch preview`)
- **Message de commit/update :** `Design: Mise a jour du style des vocaux parents avec bouton play transparent`
- **Lien du dashboard :** [Update 38fcd444](https://expo.dev/accounts/tianyr/projects/KeepYourSeed/updates/38fcd444-3085-4f23-a8c3-1cb984bedf72)
- **Modifications principales (`RecordingItem.js`) :**
  - Changement du fond de la carte parent pour un marron foncé (`#78350F`).
  - Suppression de la bordure d'accentuation pour un look plus minimaliste.
  - Transformation du bouton Play en un anneau fin (fond transparent, bordure `rgba(255, 255, 255, 0.8)`).
  - Harmonisation des couleurs de texte et d'icônes (Pin, GitBranch) en beige clair (`#E8D5BF`) pour un effet "luxe discret" et un respect parfait de la norme d'accessibilité WCAG AA.
