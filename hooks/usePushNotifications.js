import { useState, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { supabase } from '../services/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Comportement par défaut des notifications quand l'application est ouverte
// Notifications.setNotificationHandler({ // => Le téléphone ouvre sa fonction pour recevoir des info sur comment il va configurer ses notifications dans le téléphone
//   handleNotification: async () => ({  // => handleNotification recoit les infos de configuration à n'importe quel moment (async) : il peut changer à n'importe quel moment et envoie ses valeurs à setNotifications
//     shouldShowAlert: true, // => Ca c'est les variables en entrée de de handle notification => handleNotification recoit des infos vrai ou faux et exécute des instruction à partir de ces info de départ puis envoie le return
//     shouldPlaySound: true,
//     shouldSetBadge: false,
//   }), // => Cette fonction handleNotification () renvoie un vrai ou faux => setNotification recoit ce vrai ou faux et l'envoie dans sa fonction puis renvoie un vrai ou faux 
// });

// Comportement par défaut (en haut du code). L'appli envoie au telephone des notifications, la avec ces fonctions, on vas configurer comment les notifications vont agir sur le téléphone en fonction des infos recu dans handleNotification
Notifications.setNotificationHandler({ // J'appelle via cette ligne une fonction d'expo qui recoit en entrée les infos de la notification
  handleNotification: async () => ({ // => handleNotification = fonction qui défini quoi faire quand on va attraper la notification qui arrive => cette fonction est executé à chaque fois qu'une notif arrive (c'est pas écris la variable d'entrée mais c'est un comportement par défaut de la fonction : handleNotification recoit en entrée la variable notification de l'appli dans lequel il est.) / async = j'ai le droit d'executer des fonctions qui prennent du temps avant d'envoyer ma réponse =
    shouldPlaySound: true, // => ca c'est le return qu'on envoie au système d'Expo au moment ou la notif arrive => donc la fonction est exécuté à chaque notif ??? mais pas setnotificationhandleR ?? => Oui 
    shouldShowAlert: true,
    shouldSetBadge: false,
  }) // => Il fournis la décision finale pour setNotificationHandler => ca veut dire qu'il renvoie un vrai ou faux ou il renvoie une variable ? => il renvoie les 3 infos à qui si c'est pas a setnotification ? a expo ? par quel moyen ? ca veut dire quoi a expo enfaite ca va ou ? => Il renvoie a expo par le biais de handleNotification les règles du jeu.

  // J'arrive pas a 
})

// Moi je pensais que la fonction gérais les paramétrage de l'utilisateurs (en mode la fonction recoit les changements de paramètre de l'utilisateur) alors que enfaite elle impose un comportement par défaut ici, en envoyant toujours les mêmes infos à expo à chaque fois qu'il recoit une notif. => expo c'est quoi enfaite ? une bibliothèque de fonction prédéfini qui intéragis avec le téléphone ? => Oui en gros c'est des fonctions qui traduise le code javascript simple (ex : classe "Notification.SetNotification") en code interprétable par soit les Iphones soit les Androids
// La fonction du dessus écris les règles du jeux pour chaque notif par défaut. 

const INSPIRING_MESSAGES = [
  "As-tu un sujet de gratitude particulier aujourd'hui ?",
  "Quel est ton sujet de reconnaissance du jour ?",
  "Quel enseignement t'as donné Jésus aujourd'hui ?",
  "Une victoire à célébrer aujourd'hui?",
  "Pour qui aimerais tu prier aujourd'hui ?",
  "Quelle méditation veux tu garder pour aujourd'hui ?",
  "Pour qui as tu à coeur de prier en ce moment ? ",
  "Prie pour lui !",
  "Quel fruit veux tu manifester aujourd'hui ?",
  "Un encouragement aujourd'hui ? Garde une graine pour ton coeur.",
  "Y a-t-il quelqu'un que tu aimerais remercier aujourd'hui ?",
  "Quel verset t'as touché récemment ?",
  "Quelle situation qui t'as interpellé aujoutd'hui ?",
  "Qui t'as encouragé dernièrement ? Quel était le thème du partage ?",
  "Quelle personne voudrais-tu porter en prière régulièrement ?",
  "Découvre tu une nouvelle facette de Dieu en ce moment ?",
  "Quelle interaction t'as marqué aujourd'hui ?",
  "Avec quelle pensée traverse tu tes journées en ce moment ?",
  "Pour qu'elle chose es tu fier d'agir aujourd'hui ?",
  "As tu remarqué un changement en toi aujourd'hui ?"
];

async function ensureAndroidNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Rappels & Messages',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      sound: 'default',
    });
  }
}

let hasLoadedInitialReminders = false;

export function usePushNotifications(session) {
  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState(false);
  const notificationListener = useRef();
  const responseListener = useRef();

  // Recharger et planifier les rappels quotidiens locaux au démarrage (avec ou sans compte)
  useEffect(() => {
    if (Platform.OS === 'web' || hasLoadedInitialReminders) return;
    hasLoadedInitialReminders = true;

    const loadAndScheduleReminders = async () => {
      try {
        const enabled = await AsyncStorage.getItem('dailyReminderEnabled');
        if (enabled === 'true') {
          const time = await AsyncStorage.getItem('dailyReminderTime');
          const [h, m] = (time || '20:00').split(':').map(Number);
          await scheduleRotatingDailyReminders(h, m);
        }
      } catch (e) {
        console.error("Erreur chargement rappels", e);
      }
    };
    loadAndScheduleReminders();
  }, []);

  useEffect(() => {
    // Si l'utilisateur est connecté, on enregistre le token push Supabase
    if (session?.user?.id) {
      registerForPushNotificationsAsync().then(token => {
        if (token) {
          setExpoPushToken(token);
          saveTokenToSupabase(token, session.user.id);
        }
      });
    }

    // Écouteur quand une notification est reçue (app ouverte)
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    // Écouteur quand l'utilisateur clique sur la notification
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification cliquée:', response);
    });

    return () => {
      if (notificationListener.current) notificationListener.current.remove();
      if (responseListener.current) responseListener.current.remove();
    };
  }, [session?.user?.id]);

  async function registerForPushNotificationsAsync() {
    let token;

    await ensureAndroidNotificationChannel();

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        console.log('Permission refusée pour les notifications push');
        return;
      }

      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

      if (!projectId) {
        console.log("Erreur: projectId non trouvé dans app.json");
        return;
      }

      try {
        token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
        console.log("Token généré:", token);
      } catch (e) {
        token = null;
        console.error("Erreur lors de la génération du token", e);
      }
    } else {
      console.log('Must use physical device for Push Notifications');
    }

    return token;
  }

  async function saveTokenToSupabase(token, userId) {
    if (!token || !userId) return;

    try {
      // Upsert the token to Supabase
      const { error } = await supabase
        .from('user_push_tokens')
        .upsert({
          user_id: userId,
          expo_push_token: token
        }, { onConflict: 'expo_push_token' });

      if (error) {
        console.error('Erreur lors de la sauvegarde du token dans Supabase:', error);
      } else {
        console.log('Token sauvegardé avec succès !');
      }
    } catch (e) {
      console.error('Erreur inattendue:', e);
    }
  }

  // Fonction utilitaire pour tester une notification locale
  async function scheduleLocalNotification(title, body, delayInSeconds = 2) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: title || "🔔 Notification Test",
        body: body || "Ceci est un test de notification locale !",
        data: { data: 'test' },
      },
      trigger: { seconds: delayInSeconds },
    });
  }

  async function cancelDailyReminder() {
    if (Platform.OS === 'web') return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('Toutes les notifications programmées ont été annulées.');
  }

  async function scheduleRotatingDailyReminders(hour, minute) {
    if (Platform.OS === 'web') return false;
    await ensureAndroidNotificationChannel();
    await cancelDailyReminder(); // On nettoie les anciennes

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      if (newStatus !== 'granted') return false;
    }

    let countScheduled = 0;
    // On programme les 14 prochains jours
    for (let i = 0; i < 14; i++) {
      const trigger = new Date();
      trigger.setDate(trigger.getDate() + i);
      trigger.setHours(hour, minute, 0, 0);

      // Si l'heure est déjà passée aujourd'hui, on ignore ce jour
      if (i === 0 && trigger < new Date()) {
        continue;
      }

      const randomMessage = INSPIRING_MESSAGES[Math.floor(Math.random() * INSPIRING_MESSAGES.length)];

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "🌱 KeepYourSeed",
            body: randomMessage,
            data: { type: 'daily_reminder' },
            channelId: 'default',
            priority: Notifications.AndroidNotificationPriority.MAX,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: trigger,
          },
        });
        countScheduled++;
      } catch (e) {
        console.error("Erreur lors de la programmation de la notification:", e);
      }
    }

    console.log(`Programmation de ${countScheduled} rappels quotidiens à ${hour}:${minute} terminée.`);
    return true;
  }

  return {
    expoPushToken,
    notification,
    scheduleLocalNotification,
    scheduleRotatingDailyReminders,
    cancelDailyReminder,
  };
}

export async function scheduleTimeCapsuleNotification(title, deliverDate, recordingId) {
  if (!deliverDate) return false;

  const targetDate = new Date(deliverDate);
  if (targetDate <= new Date()) return false;

  try {
    await ensureAndroidNotificationChannel();

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      if (newStatus !== 'granted') return false;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🚀 Capsule Temporelle",
        body: `Ton message "${title}" est prêt à être écouté !`,
        data: { type: 'time_capsule', id: recordingId },
        channelId: 'default',
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate,
      },
    });
    console.log(`Notification capsule programmée pour le ${targetDate.toLocaleString()}`);
    return true;
  } catch (e) {
    console.error("Erreur lors de la programmation de la capsule:", e);
    return false;
  }
}
