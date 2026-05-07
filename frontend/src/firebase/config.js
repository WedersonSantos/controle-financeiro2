import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBakcZ2khS73fPMcQfci5twaoGEe-pJNyI",
  authDomain: "encanto-de-mulher.firebaseapp.com",
  projectId: "encanto-de-mulher",
  storageBucket: "encanto-de-mulher.appspot.com",
  messagingSenderId: "263239037218",
  appId: "1:263239037218:web:709328b7a4a6051f6df57b"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar serviços
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
