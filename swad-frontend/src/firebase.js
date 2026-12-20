import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Without an API key getAuth() throws at import time and blanks the whole app,
// so leave auth null and let Google sign-in report it instead.
if (!firebaseConfig.apiKey) {
  console.warn("Firebase config missing: set VITE_FIREBASE_* in swad-frontend/.env");
}

export const auth = firebaseConfig.apiKey ? getAuth(initializeApp(firebaseConfig)) : null;
