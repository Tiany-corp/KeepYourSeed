import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Linking } from 'react-native';
import SafeScreen from '../components/SafeScreen';
import {
    ArrowLeft,
    ShieldCheck,
    Database,
    Cloud,
    Trash2,
    Activity,
    UserCheck,
    Lock,
    Scale,
    FileText,
    Smartphone,
    AlertTriangle,
    HardDrive,
    RefreshCw,
} from 'lucide-react-native';
import Logo from '../components/Logo';
import { APP_VERSION, TERMS_UPDATED_AT } from '../utils/appInfo';

const CONTACT_EMAIL = 'keepyourseeds@outlook.fr';
const PRIVACY_POLICY_URL = 'https://lace-collard-11d.notion.site/Politique-de-confidentialit-4098d8779745809d97c6ecc225a254e2';

const PRIVACY_SECTIONS = [
    {
        icon: ShieldCheck,
        title: '1. Notre promesse',
        paragraphs: [
            "Keep Your Seeds est pensé comme votre espace de pensées personnelles. Notre objectif est de vous offrir un lieu sûr pour déposer vos pensées et les entretenir au quotidien.",
            "Vos pensées vous appartiennent : nous ne revendrons jamais vos données personnelles, nous n'écoutons pas vos enregistrements et nous collectons le strict minimum nécessaire au fonctionnement du service.",
        ],
    },
    {
        icon: Database,
        title: '2. Données collectées et permissions',
        paragraphs: [
            "Compte : votre adresse email (ou l'identifiant fourni par Google ou Apple si vous choisissez ces connexions), utilisée uniquement pour sécuriser votre compte, retrouver vos sauvegardes sur vos appareils et vous informer exceptionnellement des mises à jour majeures.",
            "Enregistrements et métadonnées : vos fichiers audio, titres, émojis/étiquettes et dates (notamment pour vos pensées programmées) ne sont collectés sur le Cloud que si vous avez créé un compte, activé la sauvegarde automatique et que l'icône Cloud s'affiche en vert sur l'audio.",
            "Permissions : le microphone est utilisé uniquement lorsque vous lancez un enregistrement, et les notifications servent uniquement aux rappels quotidiens locaux sur votre appareil.",
        ],
        cloudBadgeText: "Nuage vert sur l'audio = sauvegardé sur votre compte Cloud",
    },
    {
        icon: Cloud,
        title: '3. Stockage : téléphone et Cloud',
        paragraphs: [
            "Keep Your Seeds repose sur une approche « Local-First ».",
            "Mode local : sans compte, ou sans sauvegarde automatique activée, vos audios restent exclusivement sur votre téléphone. Il n'y a aucun envoi sur Cloud.",
            "Mode Cloud : si vous créez un compte et activez la sauvegarde automatique, vos audios et étiquettes sont transférés de façon chiffrée (HTTPS) vers notre hébergeur Supabase en Irlande (Union Européenne), avec un accès strictement restreint à votre compte. Déconnecter votre compte conserve vos notes sur votre appareil.",
        ],
    },
    {
        icon: Trash2,
        title: '4. Conservation et suppression',
        paragraphs: [
            "Sur le Cloud (Supabase) : vos données sont conservées tant que votre compte est actif. La suppression de votre compte depuis les paramètres efface instantanément et définitivement toutes vos données en ligne (audios et métadonnées).",
            "Sur votre appareil : par sécurité, supprimer votre compte Cloud n'efface pas les fichiers locaux. Utilisez « Vider le stockage local » dans les paramètres ou désinstallez l'application pour les supprimer.",
            `Sans accès à l'application : vous pouvez demander la suppression complète de votre compte et de vos données sous 48 h en écrivant à ${CONTACT_EMAIL}.`,
        ],
    },
    {
        icon: Activity,
        title: '5. Stabilité et bugs',
        paragraphs: [
            "Nous n'intégrons aucun outil publicitaire ou de suivi analytique tiers. Seuls les rapports techniques anonymes fournis par Apple ou Google (modèle d'appareil, version système, type d'erreur) peuvent être consultés en cas de crash si vous les avez autorisés dans vos réglages.",
        ],
    },
    {
        icon: UserCheck,
        title: '6. Protection des mineurs',
        paragraphs: [
            "En raison du caractère personnel des enregistrements vocaux, Keep Your Seeds est réservé aux personnes âgées d'au moins 15 ans (ou l'âge de majorité numérique applicable dans votre pays). En créant un compte, vous certifiez remplir cette condition.",
        ],
    },
    {
        icon: Lock,
        title: '7. Sécurité et limites',
        paragraphs: [
            "Nous appliquons des mesures de sécurité standards (chiffrement HTTPS en transit, règles d'accès strictes RLS). Aucun stockage électronique n'étant infaillible à 100 %, nous nous engageons à vous avertir dans les délais légaux en cas de faille de sécurité avérée.",
        ],
    },
    {
        icon: Scale,
        title: '8. Vos droits (RGPD)',
        paragraphs: [
            `Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et d'effacement de vos données. Vous pouvez exercer ces droits directement depuis les paramètres de l'application ou en écrivant à ${CONTACT_EMAIL}.`,
        ],
    },
];

const TERMS_SECTIONS = [
    {
        icon: FileText,
        title: '1. Objet et acceptation',
        paragraphs: [
            "Les présentes Conditions Générales d'Utilisation (CGU) définissent les règles d'utilisation de Keep Your Seeds. En créant un compte ou en utilisant l'application, vous les acceptez dans leur intégralité.",
        ],
    },
    {
        icon: Smartphone,
        title: '2. Nature du service',
        paragraphs: [
            "Keep Your Seeds est un journal vocal pensé pour fonctionner avant tout en local (Local-First), avec des outils d'enregistrement et d'historique. La sauvegarde sur le Cloud est une fonctionnalité additionnelle optionnelle.",
        ],
    },
    {
        icon: AlertTriangle,
        title: '3. Responsabilités et perte de données',
        paragraphs: [
            "Vous êtes seul(e) responsable des enregistrements que vous créez et des contenus que vous choisissez de partager.",
            "Risque de perte locale : sans sauvegarde Cloud activée, vos audios sont stockés uniquement sur la mémoire de votre téléphone. En cas de perte, vol, panne ou désinstallation, ces données seront définitivement perdues.",
            "Usage licite : vous vous engagez à ne pas utiliser nos serveurs Cloud pour stocker des contenus illicites, des fichiers malveillants ou des données étrangères à l'enregistrement vocal de l'application.",
        ],
    },
    {
        icon: HardDrive,
        title: '4. Quotas et limites techniques',
        paragraphs: [
            "L'espace de sauvegarde Cloud gratuit est actuellement limité à 30 Mo par compte. Une fois ce quota atteint, l'application continue de fonctionner normalement en enregistrant vos nouveaux audios exclusivement en local.",
            "L'éditeur se réserve le droit de faire évoluer ce quota ou de proposer des options d'extension à l'avenir.",
        ],
    },
    {
        icon: ShieldCheck,
        title: '5. Disponibilité et limitation de garantie',
        paragraphs: [
            "Keep Your Seeds est fourni « en l'état » et « selon sa disponibilité ». Bien que nous mettions tout en œuvre pour assurer la fiabilité du service (obligation de moyens), nous ne pouvons garantir l'absence totale de bugs, d'interruptions ou de perte accidentelle sur des infrastructures tierces.",
            "Ce service gratuit ne constitue pas un coffre-fort infaillible : nous vous recommandons d'exporter ou de conserver une copie de secours ailleurs (par exemple via le bouton de partage) pour vos enregistrements les plus précieux.",
        ],
    },
    {
        icon: RefreshCw,
        title: "6. Évolution de l'application",
        paragraphs: [
            "Nous faisons évoluer Keep Your Seeds régulièrement pour améliorer l'expérience et la sécurité. En cas d'évolution majeure du service Cloud, vous en serez informé(e) à l'avance et vos enregistrements locaux sur votre appareil resteront toujours intacts et accessibles.",
        ],
    },
];

function SectionCard({ icon: Icon, title, paragraphs, cloudBadgeText = undefined }) {
    return (
        <View style={styles.card}>
            <View style={styles.sectionHeader}>
                <Icon size={19} color="#D4A574" style={styles.sectionIcon} />
                <Text style={styles.sectionTitle}>{title}</Text>
            </View>
            {paragraphs.map((paragraph, index) => (
                <Text
                    key={index}
                    style={[styles.text, index < paragraphs.length - 1 && styles.paragraphGap]}
                >
                    {paragraph}
                </Text>
            ))}
            {cloudBadgeText && (
                <View style={styles.cloudHintRow}>
                    <Cloud size={15} color="#10B981" />
                    <Text style={styles.cloudHintText}>{cloudBadgeText}</Text>
                </View>
            )}
        </View>
    );
}

export default function TermsScreen({ onBack }) {
    const handleContactPress = () => {
        Linking.openURL(`mailto:${CONTACT_EMAIL}`);
    };

    const handleOpenOnlinePolicy = () => {
        Linking.openURL(PRIVACY_POLICY_URL);
    };

    return (
        <SafeScreen style={styles.container}>
            <View style={styles.header}>

                <Text style={styles.headerTitle}>Confidentialité & Conditions</Text>
                <View style={{ width: 40 }} />
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <ArrowLeft size={20} color="#78350F" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.introSection}>
                    <Logo size={60} style={styles.logo} variant="brand" />
                    <Text style={styles.appName}>Keep Your Seeds</Text>
                </View>

                <Text style={styles.partHeading}>1. Politique de Confidentialité</Text>
                {PRIVACY_SECTIONS.map((section) => (
                    <SectionCard key={section.title} {...section} />
                ))}

                <Text style={[styles.partHeading, styles.partHeadingSpaced]}>
                    2. Conditions Générales d'Utilisation
                </Text>
                {TERMS_SECTIONS.map((section) => (
                    <SectionCard key={section.title} {...section} />
                ))}

                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        En utilisant Keep Your Seeds, vous acceptez cette politique de confidentialité et ces conditions d'utilisation.
                        {'\n'}Pour toute question, veuillez nous contacter via cette adresse :{' '}
                        <Text onPress={handleContactPress} style={styles.footerLink}>
                            {CONTACT_EMAIL}
                        </Text>
                        {'\n'}
                        <Text onPress={handleOpenOnlinePolicy} style={styles.footerLink}>
                            Consulter la version en ligne
                        </Text>


                    </Text>
                    <TouchableOpacity style={styles.acceptButton} onPress={onBack}>
                        <Text style={styles.acceptButtonText}>J'ai compris</Text>
                    </TouchableOpacity>

                    <Text style={styles.version}>{'\n'}Version {APP_VERSION} • Mise à jour : {TERMS_UPDATED_AT}</Text>

                </View>
            </ScrollView>
        </SafeScreen>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 15 : 50,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#E8D5BF',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#292524',
    },
    backButton: {
        padding: 8,
        backgroundColor: '#F5F0E8',
        borderRadius: 12,
    },
    content: {
        padding: 20,
        width: '100%',
        maxWidth: 760,
        alignSelf: 'center',
    },
    introSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logo: {
        marginBottom: 10,
    },
    appName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#78350F',
    },
    version: {
        fontSize: 13,
        color: '#A8A29E',
        marginTop: 4,
        textAlign: 'center',
    },
    partHeading: {
        fontSize: 15,
        fontWeight: '700',
        color: '#78350F',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 12,
        marginLeft: 4,
    },
    partHeadingSpaced: {
        marginTop: 14,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 18,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: '#E8D5BF',
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
            android: { elevation: 2 },
            web: { boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
        }),
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    sectionIcon: {
        marginRight: 10,
    },
    sectionTitle: {
        flex: 1,
        fontSize: 15.5,
        fontWeight: 'bold',
        color: '#292524',
    },
    text: {
        fontSize: 14.5,
        lineHeight: 21,
        color: '#78716C',
    },
    paragraphGap: {
        marginBottom: 8,
    },
    cloudHintRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 10,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 10,
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
    },
    cloudHintText: {
        flex: 1,
        fontSize: 12.5,
        fontWeight: '600',
        color: '#065F46',
    },
    footer: {
        marginTop: 16,
        marginBottom: 40,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12.5,
        color: '#78716C',
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 19,
    },
    footerLink: {
        color: '#78350F',
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
    acceptButton: {
        backgroundColor: '#78350F',
        paddingHorizontal: 40,
        paddingVertical: 16,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
    },
    acceptButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
