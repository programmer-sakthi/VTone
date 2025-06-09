import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const fetchWorkoutDetails = async (workoutName: string) => {
  try {
    // Validate workout name
    if (!workoutName || typeof workoutName !== 'string' || workoutName.trim() === '') {
      return null;
    }

    // Use the exact workout name
    const workoutRef = doc(db, 'Workouts', workoutName);
    const workoutDoc = await getDoc(workoutRef);

    if (!workoutDoc.exists()) {
      return null;
    }

    const workoutData = workoutDoc.data();
    return workoutData;
  } catch (error) {
    console.error('[Firebase] Error fetching workout details:', error);
    // Return null instead of throwing to prevent app crashes
    return null;
  }
}; 