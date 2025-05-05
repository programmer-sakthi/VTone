/* eslint-disable prettier/prettier */
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCyElw7leg5Fjg8UizTbiN0aNCot6U5tK4',
  authDomain: 'coffee-service-d0c4b.firebaseapp.com',
  projectId: 'coffee-service-d0c4b',
  storageBucket: 'coffee-service-d0c4b.firebasestorage.app',
  messagingSenderId: '681395351179',
  appId: '1:681395351179:web:9638ad5acada7b1f0e2e8e',
  measurementId: 'G-9J27T1ZGZ3',
};
// Initialize Firebase
// export const test = () => {
//   console.log(process.env.API_KEY);
// }
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const db = getFirestore(app);
export const storage = getStorage(app);
