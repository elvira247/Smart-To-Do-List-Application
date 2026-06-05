importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAixHuhVpBuEAMjX3EDtiXaLcqnLW-VT0E",
  authDomain: "smart-to-do-list-app-a992f.firebaseapp.com",
  projectId: "smart-to-do-list-app-a992f",
  storageBucket: "smart-to-do-list-app-a992f.firebasestorage.app",
  messagingSenderId: "1097314543303",
  appId: "1:1097314543303:web:e74dc6cdcebd94d7a040e2",
  measurementId: "G-5NWNYYPECR"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title ?? "Smart To-Do reminder";
  const options = {
    body: payload.notification?.body ?? "You have an upcoming task deadline.",
    icon: "/icon.svg"
  };

  self.registration.showNotification(title, options);
});
