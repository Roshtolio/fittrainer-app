import { initializeApp } from "firebase/app"
import { getAuth, setPersistence, browserLocalPersistence } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyBJRmQfY2Q1m9PbWil9-p5lzEk3TRppDkk",
  authDomain: "fittrainer-3cddb.firebaseapp.com",
  projectId: "fittrainer-3cddb",
  storageBucket: "fittrainer-3cddb.firebasestorage.app",
  messagingSenderId: "747432270314",
  appId: "1:747432270314:web:08cb6a0d2d9538be217a93"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

setPersistence(auth, browserLocalPersistence).catch(console.error)