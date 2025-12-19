// Firebase Configuration
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyAj-9iHUqHMEigGP3ek1MUk0e4pu6z7ayE",
    authDomain: "agriconnect-f98ad.firebaseapp.com",
    projectId: "agriconnect-f98ad",
    storageBucket: "agriconnect-f98ad.firebasestorage.app",
    messagingSenderId: "176330299220",
    appId: "1:176330299220:web:bcb15e0c93a07c721fdac1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
