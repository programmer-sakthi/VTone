import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface ExerciseSet {
  reps: string;
  weight: string;
  time: string;
}

interface ExerciseWithSets {
  workoutName: string;
  sets: ExerciseSet[];
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
}

interface WorkoutPlanData {
  workoutPlanId: string;
  caloriesBurned: number;
  exercises: {
    exerciseId: string;
    sets: {
      reps?: number;
      weight?: number;
      time?: number;
    }[];
  }[];
}

const handleAssignWorkoutPlan = async (
  clientId: string,
  selectedDate: string,
  workoutPlanId: string,
  exercises: ExerciseWithSets[],
  caloriesBurned: number
): Promise<{ success: boolean; message: string }> => {
  try {
    // Basic validation
    if (!clientId || !selectedDate || !workoutPlanId || !exercises || caloriesBurned === undefined) {
      return {
        success: false,
        message: 'Missing required data for workout plan assignment',
      };
    }

    console.log('Validating exercises:', JSON.stringify(exercises, null, 2));

    // Validate exercises data
    const invalidExercises = exercises.filter(exercise => {
      // Check for missing workoutName or sets
      if (!exercise.workoutName || !exercise.sets || exercise.sets.length === 0) {
        console.log('Invalid exercise - missing name or sets:', exercise);
        return true;
      }

      // Validate sets based on exercise type
      const hasInvalidSets = exercise.sets.some(set => {
        let isValid = false;
        console.log('Validating set:', {
          exerciseType: exercise.exerciseType,
          set,
          reps: set.reps,
          weight: set.weight,
          time: set.time
        });

        switch (exercise.exerciseType) {
          case 'reps':
            isValid = !!set.reps && Number(set.reps) > 0;
            break;
          case 'repsAndWeight':
            isValid = !!set.reps && !!set.weight && 
                     Number(set.reps) > 0 && Number(set.weight) > 0;
            break;
          case 'time':
            isValid = !!set.time && Number(set.time) > 0;
            console.log('Time validation:', {
              time: set.time,
              isValid,
              parsedTime: Number(set.time)
            });
            break;
          default:
            isValid = !!set.reps && Number(set.reps) > 0;
        }
        
        if (!isValid) {
          console.log('Invalid set for exercise type:', {
            exerciseType: exercise.exerciseType,
            set,
            isValid
          });
        }
        return !isValid;
      });

      if (hasInvalidSets) {
        console.log('Exercise has invalid sets:', exercise);
      }
      return hasInvalidSets;
    });

    if (invalidExercises.length > 0) {
      console.log('Invalid exercises found:', invalidExercises);
      return {
        success: false,
        message: 'Invalid exercise data. Please check all exercises have valid sets.',
      };
    }

    // Check if client exists
    const clientRef = doc(db, 'Clients', clientId);
    const clientDoc = await getDoc(clientRef);

    if (!clientDoc.exists()) {
      return {
        success: false,
        message: 'Client not found',
      };
    }

    // Prepare the data for Firestore
    const workoutPlanData: WorkoutPlanData = {
      workoutPlanId,
      caloriesBurned,
      exercises: exercises.map(exercise => {
        console.log('Processing exercise for storage:', {
          name: exercise.workoutName,
          type: exercise.exerciseType,
          sets: exercise.sets
        });

        return {
          exerciseId: exercise.workoutName,
          sets: exercise.sets.map(set => {
            const mappedSet: { reps?: number; weight?: number; time?: number } = {};
            
            // Only store fields that have values
            switch (exercise.exerciseType) {
              case 'reps':
                if (set.reps && Number(set.reps) > 0) {
                  mappedSet.reps = Number(set.reps);
                }
                break;
              case 'repsAndWeight':
                if (set.reps && Number(set.reps) > 0) {
                  mappedSet.reps = Number(set.reps);
                }
                if (set.weight && Number(set.weight) > 0) {
                  mappedSet.weight = Number(set.weight);
                }
                break;
              case 'time':
                if (set.time && Number(set.time) > 0) {
                  mappedSet.time = Number(set.time);
                }
                break;
              default:
                if (set.reps && Number(set.reps) > 0) {
                  mappedSet.reps = Number(set.reps);
                }
            }
            
            console.log('Mapped set:', {
              original: set,
              mapped: mappedSet
            });
            
            return mappedSet;
          }),
        };
      }),
    };

    console.log('Final workout plan data:', JSON.stringify(workoutPlanData, null, 2));

    // Save to Firestore
    const assignedWorkoutRef = doc(clientRef, 'AssignedWorkouts', selectedDate);
    await setDoc(assignedWorkoutRef, workoutPlanData);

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

