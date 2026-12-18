import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "fir-38d3e.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "fir-38d3e",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "fir-38d3e.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "855723235188",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:855723235188:web:57b553a7b916592a853e21",
};

if (!firebaseConfig.apiKey) {
  throw new Error("Missing VITE_FIREBASE_APIKEY in the client environment.");
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export { auth, provider };