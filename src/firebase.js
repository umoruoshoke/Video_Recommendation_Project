// src/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// ✅ Your actual Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAYyg5BY1BUwJFzu5DtgxczF_XnN7_mZF8",
  authDomain: "video-recommender-1234.firebaseapp.com",
  projectId: "video-recommender-1234",
  storageBucket: "video-recommender-1234.firebasestorage.app",
  messagingSenderId: "428146721286",
  appId: "1:428146721286:web:8f48bae7b183963a82f987",
  measurementId: "G-KMKWNHSXLC"
};

// ✅ Initialize Firebase and export Firestore instance
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
