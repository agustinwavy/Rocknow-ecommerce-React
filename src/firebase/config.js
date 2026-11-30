import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD-S6f8aGLMHdmBTVSy4g8Fqn9WPppLhoU",
  authDomain: "rocknow-15eb6.firebaseapp.com",
  projectId: "rocknow-15eb6",
  storageBucket: "rocknow-15eb6.firebasestorage.app",
  messagingSenderId: "818459663235",
  appId: "1:818459663235:web:68dd5e41496541abd874b6",
  measurementId: "G-X460DBP505"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);