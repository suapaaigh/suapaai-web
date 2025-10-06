// Firebase Configuration
// Replace these values with your actual Firebase project configuration
// Get these from Firebase Console: Project Settings > General > Your apps > Firebase SDK snippet

const firebaseConfig = {
    apiKey: "AIzaSyBm1H987yYiM8W8YifRvPrIJ-ZoJEUietg",
    authDomain: "sua-pa-ai-dfeb8.firebaseapp.com",
    projectId: "sua-pa-ai-dfeb8",
    storageBucket: "sua-pa-ai-dfeb8.firebasestorage.app",
    messagingSenderId: "176898539419",
    appId: "1:176898539419:web:e5d44328a2ad784a65eb3e",
    measurementId: "G-F0M9DMF399"
};

// Import Firebase modules from CDN
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    updateProfile
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Export Firebase services
export {
    auth,
    db,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    googleProvider,
    signInWithPopup,
    sendPasswordResetEmail,
    updateProfile,
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
};
