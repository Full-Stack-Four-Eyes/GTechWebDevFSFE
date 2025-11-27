import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCp-NtX0y6SeEKQ4NrSzRogeBmFcxCZw-w",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "lgu-gradflow.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "lgu-gradflow",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "lgu-gradflow.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "546119771948",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:546119771948:web:2d3db6de9265964d2dee89",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-8D5NDN1RMK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app); // Firestore for data storage
export default app;

