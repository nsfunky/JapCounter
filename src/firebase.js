// Firebase configuration
// Users should replace these with their own Firebase config
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDemo-JapKaro-Replace-With-Your-Key",
  authDomain: "japkaro-app.firebaseapp.com",
  projectId: "japkaro-app",
  storageBucket: "japkaro-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
