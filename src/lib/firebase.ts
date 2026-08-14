import { initializeApp, getApps, getApp, setLogLevel, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  increment, 
  query, 
  orderBy,
  onSnapshot,
  Firestore
} from 'firebase/firestore';
import { getDatabase, ref, get, child, Database } from 'firebase/database';
import { getAuth, signInAnonymously as firebaseSignInAnonymously, Auth } from 'firebase/auth';

export interface FirebaseConfigType {
  apiKey: string;
  authDomain: string;
  databaseURL?: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const EMBEDDED_FIREBASE_CONFIG: FirebaseConfigType = {
  apiKey: "AIzaSyAmXRN9i0dlvF_QuEfMFb7EuzcsZHwaGIU",
  authDomain: "movie-site-ee88b.firebaseapp.com",
  databaseURL: "https://movie-site-ee88b-default-rtdb.firebaseio.com",
  projectId: "movie-site-ee88b",
  storageBucket: "movie-site-ee88b.firebasestorage.app",
  messagingSenderId: "746721410845",
  appId: "1:746721410845:web:9dcbc799e7793962b8abf4"
};

export function getFirebaseConfig(): FirebaseConfigType {
  const envKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (envKey && envKey.length > 10) {
    return {
      apiKey: envKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
      databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || `https://${import.meta.env.VITE_FIREBASE_PROJECT_ID}-default-rtdb.firebaseio.com`,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
      appId: import.meta.env.VITE_FIREBASE_APP_ID || ""
    };
  }

  return EMBEDDED_FIREBASE_CONFIG;
}

const config = getFirebaseConfig();

export const isFirebaseConfigured = Boolean(
  config.apiKey &&
  config.apiKey.length > 10 &&
  config.projectId
);

try {
  setLogLevel('silent');
} catch {
  // ignore
}

let app: FirebaseApp | undefined;
let db: Firestore | any;
let rtdb: Database | any;
let auth: Auth | any;

if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(config) : getApp();
    db = getFirestore(app);
    try {
      rtdb = getDatabase(app);
    } catch {
      rtdb = null;
    }
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase initialization notice:', err);
  }
}

export { app, db, rtdb, auth };

export const signInAnonymously = async (authInstance: any) => {
  if (!isFirebaseConfigured || !authInstance) {
    return null;
  }
  try {
    return await firebaseSignInAnonymously(authInstance);
  } catch (e) {
    console.warn('Anonymous sign-in notice:', e);
    return null;
  }
};

export { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  increment, 
  query, 
  orderBy,
  onSnapshot,
  ref,
  get,
  child
};




