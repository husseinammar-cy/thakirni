/**
 * FCM Web Push — جاهز لكنه معطّل افتراضياً (VITE_ENABLE_FCM=false).
 * استقبال الإشعارات والتطبيق مغلق يعمل بعد تفعيله، لكن *إرسالها* يتطلب Cloud Functions (خطة Blaze).
 * راجع SETUP.md (القسم الاختياري: إشعارات الإعلانات والتطبيق مغلق).
 */
import { arrayUnion, updateDoc } from 'firebase/firestore';
import { app } from './firebase';
import { userRef } from './db';

export const fcmEnabled = import.meta.env.VITE_ENABLE_FCM === 'true';

export async function registerFcmToken() {
  if (!fcmEnabled || !('serviceWorker' in navigator)) return;
  const { getMessaging, getToken, isSupported } = await import('firebase/messaging');
  if (!(await isSupported())) return;
  const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/firebase-cloud-messaging-push-scope' });
  const token = await getToken(getMessaging(app), { vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY, serviceWorkerRegistration: reg });
  if (token) await updateDoc(userRef(), { fcmTokens: arrayUnion(token) });
}
