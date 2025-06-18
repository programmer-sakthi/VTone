import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutData {
  workoutId: string;
  workoutName: string;
  description: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}

/**
 * Fetches all exercises from the Firestore 'Workouts' collection.
 * @returns A promise resolving to a list of workouts or rejecting with an error message.
 */
const fetchAllExercises = async (): Promise<{
  success: boolean;
  data?: WorkoutData[];
  message?: string;
}> => {
  try {
    const workoutsCollection = collection(db, 'Workouts'); // Reference to the 'Workouts' collection
    const snapshot = await getDocs(workoutsCollection); // Fetch all documents in the collection

    const workouts: WorkoutData[] = snapshot.docs.map((doc) => ({
      workoutId: doc.id, // Use document ID as workoutId
      ...doc.data(),
    })) as WorkoutData[];

    return { success: true, data: workouts }; // Return the list of workouts
  } catch (error: any) {
    console.error('Error fetching exercises:', error);
    return { success: false, message: 'Error fetching exercises: ' + error.message }; // Return error message
  }
};

export { fetchAllExercises };
