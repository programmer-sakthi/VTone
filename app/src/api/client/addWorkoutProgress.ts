import { arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutProgress {
  workoutPlanId: string;
  workoutId: string;
  units: {
    [key: string]: number;
  };
}

const handleAddWorkoutProgress = async (
  progress: WorkoutProgress
): Promise<{ success: boolean; message: string }> => {
  try {
    // Get the workout details to validate units
    const workoutRef = doc(db, 'Workouts', progress.workoutId);
    const workoutDoc = await getDoc(workoutRef);
    
    if (!workoutDoc.exists()) {
      return {
        success: false,
        message: 'Workout not found',
      };
    }

    const workoutData = workoutDoc.data();
    const requiredUnits = workoutData.units;
    
    // Validate that all required units are provided
    const missingUnits = requiredUnits.filter(
      (unit: string) => !(unit in progress.units)
    );

    if (missingUnits.length > 0) {
      return {
        success: false,
        message: `Missing required units: ${missingUnits.join(', ')}`,
      };
    }

    // Validate that no extra units are provided
    const extraUnits = Object.keys(progress.units).filter(
      (unit) => !requiredUnits.includes(unit)
    );

    if (extraUnits.length > 0) {
      return {
        success: false,
        message: `Extra units provided: ${extraUnits.join(', ')}`,
      };
    }

    // Get the workout plan assignment
    const assignmentRef = doc(db, 'WorkoutAssignments', progress.workoutPlanId);
    const assignmentDoc = await getDoc(assignmentRef);
    
    if (!assignmentDoc.exists()) {
      return {
        success: false,
        message: 'Workout plan assignment not found',
      };
    }

    const assignment = assignmentDoc.data();
    const clientId = assignment.clientId;

    // Add the progress to the client's workout history
    const clientRef = doc(db, 'Clients', clientId);
    await updateDoc(clientRef, {
      workoutHistory: arrayUnion({
        workoutPlanId: progress.workoutPlanId,
        workoutId: progress.workoutId,
        units: progress.units,
        timestamp: new Date().toISOString(),
      }),
    });

    return {
      success: true,
      message: 'Workout progress recorded successfully',
    };
  } catch (error: any) {
    console.error('Error adding workout progress:', error);
    return {
      success: false,
      message: `Error: ${error.message}`,
    };
  }
};

export { handleAddWorkoutProgress };

