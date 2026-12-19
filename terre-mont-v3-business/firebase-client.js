import { getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const config = {
  apiKey: 'AIzaSyAiOVJTqdPNZK7dIFmAlqpG9QmQpXe9Eqg',
  authDomain: 'terre-mont-v3-test.firebaseapp.com',
  projectId: 'terre-mont-v3-test',
  appId: '1:1054412345942:web:59682acd0f214e2115e1f7',
};

export const app = getApps().find(item => item.name === '[DEFAULT]') || initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);
