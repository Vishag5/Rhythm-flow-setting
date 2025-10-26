// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCiPfHjbEOQlRCKZTC_YqohJ-ZrsO3tyO4",
  authDomain: "rhythm-for-adhd-afdf9.firebaseapp.com",
  projectId: "rhythm-for-adhd-afdf9",
  storageBucket: "rhythm-for-adhd-afdf9.firebasestorage.app",
  messagingSenderId: "904240590573",
  appId: "1:904240590573:web:47fbaf3d54a0235707a6e4",
  measurementId: "G-TCJEF7THCF"
};

// Initialize Firebase (singleton pattern to avoid multiple instances)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Analytics only on client side and if supported
let analytics;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics };
export default app;

