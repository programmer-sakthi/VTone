import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutDetails {
  workoutName?: string;
  workoutPicture?: string;
  workoutVideo?: string;
  description?: string;
  primaryMuscle?: string;
  secondaryMuscle?: string;
  sets?: Array<{ reps?: string }>;
}

export const fetchWorkoutDetails = async (workoutName: string): Promise<WorkoutDetails | null> => {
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
    return workoutData as WorkoutDetails;
  } catch (error) {
    console.error('[Firebase] Error fetching workout details:', error);
    // Return null instead of throwing to prevent app crashes
    return null;
  }
};
