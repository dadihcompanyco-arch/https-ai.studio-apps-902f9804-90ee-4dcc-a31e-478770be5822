import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase configuration from firebase-applet-config.json
const firebaseConfig = {
  projectId: "gen-lang-client-0982328685",
  appId: "1:367716464533:web:0e8a3038e85ed3d9a4a89c",
  apiKey: "AIzaSyBsfNDcBt950Oo3Tm4ghhNmYivH8IZA1Ik",
  authDomain: "gen-lang-client-0982328685.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-902f9804-90ee-4dcc-a31e-478770be5822",
  storageBucket: "gen-lang-client-0982328685.firebasestorage.app",
  messagingSenderId: "367716464533",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
