import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { isFirebaseConfigured } from "./firebase-config";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function createApp(name?: string): FirebaseApp {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* env vars and redeploy.",
    );
  }

  const existing = name
    ? getApps().find((a) => a.name === name)
    : getApps()[0];
  if (existing) return existing;
  return initializeApp(firebaseConfig, name);
}

let app: FirebaseApp | undefined;
let secondaryApp: FirebaseApp | undefined;
let db: Firestore | undefined;
let auth: Auth | undefined;
let secondaryAuth: Auth | undefined;

export function getFirebaseApp(): FirebaseApp {
  if (typeof window === "undefined") {
    throw new Error("Firebase is only available in the browser.");
  }
  if (!app) {
    app = createApp();
  }
  return app;
}

/** Secondary app so creating a business owner does not sign out super admin */
export function getSecondaryFirebaseApp(): FirebaseApp {
  if (typeof window === "undefined") {
    throw new Error("Firebase is only available in the browser.");
  }
  if (!secondaryApp) {
    secondaryApp = createApp("Secondary");
  }
  return secondaryApp;
}

export function getDb(): Firestore {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
  }
  return auth;
}

export function getSecondaryAuth(): Auth {
  if (!secondaryAuth) {
    secondaryAuth = getAuth(getSecondaryFirebaseApp());
  }
  return secondaryAuth;
}
