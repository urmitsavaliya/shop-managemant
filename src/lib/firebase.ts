// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "TODO: your api key",
  authDomain: "TODO: your auth domain",
  projectId: "TODO: your project id",
  storageBucket: "TODO: your storage bucket",
  messagingSenderId: "TODO: your messaging sender id",
  appId: "TODO: your app id"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const initializeFirebase = () => {
    if (!getApps().length) {
        return initializeApp(firebaseConfig);
    } else {
        return getApp();
    }
}

export { app };
