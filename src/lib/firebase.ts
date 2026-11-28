import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDLPc74QhiTnynh-BYOETHE0ZOuN7PNIT0",
  authDomain: "ringsud-f4cc1.firebaseapp.com",
  databaseURL: "https://ringsud-f4cc1-default-rtdb.firebaseio.com",
  projectId: "ringsud-f4cc1",
  storageBucket: "ringsud-f4cc1.firebasestorage.app",
  messagingSenderId: "596360168346",
  appId: "1:596360168346:web:416ea53e2ca1c8ea673023",
  measurementId: "G-4G2YXR1Y5F",
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function firebaseReady() {
  if (typeof window === "undefined") return null;
  if (!app) {
    app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
  return { app, auth: auth!, db: db! };
}
