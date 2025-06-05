import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface ExerciseSet {
  reps: string;
  weight: string;
}

interface ExerciseWithSets {
  workoutName: string;
  sets: ExerciseSet[];
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
}

const handleAssignWorkoutPlan = async (
  clientId: string,
  selectedDate: string,
  workoutPlanId: string,
  exercises: ExerciseWithSets[]
): Promise<{ success: boolean; message: string }> => {
  try {
    // Validate input data
    if (!clientId || !selectedDate || !workoutPlanId || !exercises) {
      return {
        success: false,
        message: 'Missing required data for workout plan assignment',
      };
    }

    // Validate exercises data
    const invalidExercises = exercises.filter(exercise => {
      if (!exercise.workoutName || !exercise.sets || !exercise.exerciseType) {
        return true;
      }

      // Check if at least one set is added
      if (exercise.sets.length === 0) {
        return true;
      }

      // Validate sets based on exercise type
      return exercise.sets.some(set => {
        switch (exercise.exerciseType) {
          case 'reps':
            return !set.reps;
          case 'repsAndWeight':
            return !set.reps || !set.weight;
          case 'time':
            return !set.reps; // Using reps field for time
          default:
            return !set.reps;
        }
      });
    });

    if (invalidExercises.length > 0) {
      return {
        success: false,
        message: 'Invalid exercise data. Please check all exercises have valid sets.',
      };
    }

    // Prepare the data for Firestore
    const workoutPlanData = {
      clientId,
      workoutPlanId,
      assignedDate: selectedDate,
      exercises: exercises.map(exercise => ({
        workoutName: exercise.workoutName,
        exerciseType: exercise.exerciseType,
        sets: exercise.sets.map(set => ({
          reps: set.reps,
          weight: set.weight || '',
        })),
      })),
      createdAt: new Date().toISOString(),
    };

    // Save to Firestore
    const workoutPlanRef = doc(collection(db, 'assignedWorkoutPlans'));
    await setDoc(workoutPlanRef, workoutPlanData);

    return {
      success: true,
      message: 'Workout plan assigned successfully',
    };
  } catch (error: any) {
    console.error('Error assigning workout plan:', error);
    return {
      success: false,
      message: `Error: ${error.message}`,
    };
  }
};

export { handleAssignWorkoutPlan };
