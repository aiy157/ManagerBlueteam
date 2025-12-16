import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
    apiKey: "AIzaSyBQGq1PHFGzpOZEfH4lIUYB756_umQTJHQ",
    authDomain: "blue-team-sports-day.firebaseapp.com",
    projectId: "blue-team-sports-day",
    storageBucket: "blue-team-sports-day.firebasestorage.app",
    messagingSenderId: "1087817469346",
    appId: "1:1087817469346:web:5005180859e452b14b36fb",
    measurementId: "G-VYWNLTW7SD"
};
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);