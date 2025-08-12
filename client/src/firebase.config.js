// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDs9bCzKjhPFYm0OsPuPS2EhXUTpG02UN4",
  authDomain: "chat-gpt-clone-e47da.firebaseapp.com",
  projectId: "chat-gpt-clone-e47da",
  storageBucket: "chat-gpt-clone-e47da.firebasestorage.app",
  messagingSenderId: "248831165856",
  appId: "1:248831165856:web:6de477566b51c5e6e010c5",
  measurementId: "G-3Z3VYWCL43",
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const goggleAuthProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(firebaseApp);

export { auth, goggleAuthProvider, db };
