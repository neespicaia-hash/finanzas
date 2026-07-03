/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  projectId: "gen-lang-client-0671896258",
  appId: "1:816609466919:web:258aeb4ffe478187140c02",
  apiKey: "AIzaSyAorJttYMvaCgJzXjY9zioS_WgFibPZyCg",
  authDomain: "gen-lang-client-0671896258.firebaseapp.com",
  storageBucket: "gen-lang-client-0671896258.firebasestorage.app",
  messagingSenderId: "816609466919"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
