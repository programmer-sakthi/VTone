import { addDoc, collection, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutProgress {
  clientId: string;
  workoutName: string;
  date: string;
  setNumber: number;
  weight: number;
  reps: number;
}

export const addWorkoutProgress = async (progress: WorkoutProgress) => {
  try {
    const clientRef = doc(db, 'clients', progress.clientId);
    const progressRef = collection(clientRef, 'WorkoutProgress');
    
    await addDoc(progressRef, {
      ...progress,
      timestamp: serverTimestamp(),
    });
    
    return true;
  } catch (error) {
    console.error('Error adding workout progress:', error);
    throw error;
  }
}; 