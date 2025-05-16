import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

// Define the WorkoutPlan interface for consistent typing
export interface WorkoutPlan {
  workoutPlanId: string;
  workoutPlanName: string;
  workoutPlanPicture: string;
  workoutPlanTime: string;
  date: string;
  trainerId: string;
  exercises: {
    workoutName: string;
    sets: { reps: string; weight: string }[];
  }[];
  lastEditor?: string;
}

/**
 * Fetches all workout plans from the Firestore 'WorkoutPlan' collection.
 * @returns A promise resolving to a list of workout plans or rejecting with an error message.
 */
const fetchAllWorkoutPlans = async (): Promise<{ success: boolean; data?: WorkoutPlan[]; message?: string }> => {
  try {
    const workoutPlansCollection = collection(db, 'WorkoutPlan');
    const snapshot = await getDocs(workoutPlansCollection);

    const workoutPlans: WorkoutPlan[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        workoutPlanId: doc.id, // Use Firestore document ID as workoutPlanId
        workoutPlanName: data.workoutPlanName,
        workoutPlanPicture: data.workoutPlanPicture,
        workoutPlanTime: data.workoutPlanTime,
        date: data.date,
        trainerId: data.trainerId,
        exercises: data.exercises,
        lastEditor: data.lastEditor,
      };
    });

    return { success: true, data: workoutPlans };
  } catch (error: any) {
    console.error('Error fetching workout plans:', error);
    return { success: false, message: 'Error fetching workout plans: ' + error.message };
  }
};

export { fetchAllWorkoutPlans };