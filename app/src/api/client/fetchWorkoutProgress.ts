import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutProgress {
  workoutPlanId: string;
  workoutId: string;
  units: {
    [key: string]: number;
  };
  timestamp: string;
}

interface WorkoutHistory {
  workoutPlanId: string;
  workoutId: string;
  units: {
    [key: string]: number;
  };
  timestamp: string;
}

const handleFetchWorkoutProgress = async (
  clientId: string,
  workoutPlanId: string
): Promise<{ success: boolean; data?: WorkoutProgress[]; message?: string }> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const clientDoc = await getDoc(clientRef);
    
    if (!clientDoc.exists()) {
      return {
        success: false,
        message: 'Client not found',
      };
    }

    const clientData = clientDoc.data();
    const workoutHistory = clientData.workoutHistory || [];

    // Filter progress for the specific workout plan
    const planProgress = workoutHistory
      .filter((entry: WorkoutHistory) => entry.workoutPlanId === workoutPlanId)
      .map((entry: WorkoutHistory) => ({
        workoutPlanId: entry.workoutPlanId,
        workoutId: entry.workoutId,
        units: entry.units,
        timestamp: entry.timestamp,
      }));

    return {
      success: true,
      data: planProgress,
    };
  } catch (error: any) {
    console.error('Error fetching workout progress:', error);
    return {
      success: false,
      message: `Error: ${error.message}`,
    };
  }
};

export { handleFetchWorkoutProgress };

