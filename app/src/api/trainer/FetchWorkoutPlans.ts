import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutPlan {
  id: string;
  workoutPlanName: string;
  workoutPlanPicture: string;
  workoutPlanTime: string;
  date: string;
  trainerId: string;
  exercises: {
    workoutName: string;
    sets: { reps: string; weight: string }[];
  }[];
}

/**
 * Fetches all workout plans from the Firestore 'WorkoutPlan' collection.
 * @returns A promise resolving to a list of workout plans or rejecting with an error message.
 */
const fetchAllWorkoutPlans = async (): Promise<{ success: boolean; data?: WorkoutPlan[]; message?: string }> => {
  try {
    const workoutPlansCollection = collection(db, 'WorkoutPlan'); // Reference to the 'WorkoutPlan' collection
    const snapshot = await getDocs(workoutPlansCollection); // Fetch all documents in the collection

    const workoutPlans: WorkoutPlan[] = snapshot.docs.map((doc) => ({
      id: doc.id, // Use document ID as the workout plan ID
      ...doc.data(),
    })) as WorkoutPlan[];

    return { success: true, data: workoutPlans }; // Return the list of workout plans
  } catch (error: any) {
    console.error('Error fetching workout plans:', error);
    return { success: false, message: 'Error fetching workout plans: ' + error.message }; // Return error message
  }
};

export { fetchAllWorkoutPlans };