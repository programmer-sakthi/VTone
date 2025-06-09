import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutUnit {
  reps?: number;
  time?: number;
  weight?: number;
}

interface LogWorkoutProgressParams {
  clientId: string;
  date: string;
  exerciseId: string;
  setNumber: number;
  units: WorkoutUnit;
}

export const logWorkoutProgress = async ({
  clientId,
  date,
  exerciseId,
  setNumber,
  units,
}: LogWorkoutProgressParams) => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const assignedWorkoutsRef = doc(clientRef, 'AssignedWorkouts', date);
    const workoutDoc = await getDoc(assignedWorkoutsRef);

    if (!workoutDoc.exists()) {
      throw new Error('No workout found for this date');
    }

    const workoutData = workoutDoc.data();
    const exerciseIndex = workoutData.exercises.findIndex(
      (ex: any) => ex.exerciseId === exerciseId
    );

    if (exerciseIndex === -1) {
      throw new Error('Exercise not found in workout plan');
    }

    // Round off all numeric values
    const roundedUnits: WorkoutUnit = {};
    if (units.reps !== undefined) roundedUnits.reps = Math.round(units.reps);
    if (units.time !== undefined) roundedUnits.time = Math.round(units.time);
    if (units.weight !== undefined) roundedUnits.weight = Math.round(units.weight);

    // Update the specific set in the exercise
    const updatedExercises = [...workoutData.exercises];
    updatedExercises[exerciseIndex].sets[setNumber - 1] = roundedUnits;

    // Update the document
    await updateDoc(assignedWorkoutsRef, {
      exercises: updatedExercises,
    });

    return { success: true, message: 'Workout progress logged successfully' };
  } catch (error) {
    console.error('Error logging workout progress:', error);
    throw error;
  }
}; 