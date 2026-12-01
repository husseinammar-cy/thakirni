// Service Worker لاستقبال إشعارات FCM والتطبيق مغلق (معطّل حتى يُفعَّل VITE_ENABLE_FCM).
// عند التفعيل: املأ firebaseConfig أدناه بنفس قيم .env
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: '', projectId: '', messagingSenderId: '', appId: '',
};

if (firebaseConfig.apiKey) {
  firebase.initializeApp(firebaseConfig);
  firebase.messaging().onBackgroundMessage((payload) => {
    const n = payload.notification || {};
    self.registration.showNotification(n.title || 'ذكّرني', { body: n.body, icon: '/icons/icon-192.png', dir: 'rtl', lang: 'ar', data: { url: '/' } });
  });
}
