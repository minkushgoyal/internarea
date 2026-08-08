import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBaIFpMPk6jfLUpzQQZpI1jkQ33ZUljITk",
  authDomain: "internarea-6b631.firebaseapp.com",
  projectId: "internarea-6b631",
  storageBucket: "internarea-6b631.firebasestorage.app",
  messagingSenderId: "847817274480",
  appId: "1:847817274480:web:e3e4b6246b3b374fba30b5",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };