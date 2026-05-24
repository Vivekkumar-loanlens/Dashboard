import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBl2PmwCyRxnEtZMRIFlTL1NhcyX_vNZWU",
  authDomain: "loanlens-consultant.firebaseapp.com",
  projectId: "loanlens-consultant",
  storageBucket: "loanlens-consultant.firebasestorage.app",
  messagingSenderId: "839322314054",
  appId: "1:839322314054:web:497073d272c478f455f147",
  measurementId: "G-CVXR04JKQR"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
