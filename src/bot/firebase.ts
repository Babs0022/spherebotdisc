import { initializeApp, getApp, type FirebaseApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { config } from 'dotenv';

config();

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};

let app: FirebaseApp;

try {
  app = getApp();
} catch (e) {
  if (!firebaseConfig.apiKey) {
      throw new Error("Firebase API key is not configured. Please check your .env file.");
  }
  app = initializeApp(firebaseConfig);
}

const db = getFirestore(app);

export { db };
