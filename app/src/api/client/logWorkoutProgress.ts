import { doc, getDoc, setDoc } from 'firebase/firestore';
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


// data format in which it is gonna be sotred in firebase :
// month_year_workout name - id 
// {
//   day : {
//     reps :
//     weight :    these units might vary based on workouts 
//   }
// }

// eg : 
//  june_2025_bicepp 
// {
      // 1: {
      //   time: 10
      // }
// }

const getMonthYear = (date: string) => {
  const d = new Date(date);
  const month = d.toLocaleString('default', { month: 'long' }).toLowerCase();
  const year = d.getFullYear();
  return `${month}_${year}`;
};

const getDayOfMonth = (date: string) => {
  const d = new Date(date);
  return d.getDate().toString();
};

const calculateAverages = (logs: Record<string, WorkoutUnit>) => {
  const averages: WorkoutUnit = {};
  const counts: Record<string, number> = {};

  // Calculate sums and counts for each unit type
  Object.values(logs).forEach((log) => {
    Object.entries(log).forEach(([key, value]) => {
      if (value !== undefined) {
        if (!averages[key as keyof WorkoutUnit]) {
          averages[key as keyof WorkoutUnit] = 0;
          counts[key] = 0;
        }
        averages[key as keyof WorkoutUnit]! += value;
        counts[key]++;
      }
    });
  });

  // Calculate final averages
  Object.keys(averages).forEach((key) => {
    if (counts[key] > 0) {
      averages[key as keyof WorkoutUnit] = Math.round(
        averages[key as keyof WorkoutUnit]! / counts[key]
      );
    }
  });

  return averages;
};

export const logWorkoutProgress = async ({
  clientId,
  date,
  exerciseId,
  setNumber,
  units,
}: LogWorkoutProgressParams) => {
  try {
    // Round off all numeric values
    const roundedUnits: WorkoutUnit = {};
    if (units.reps !== undefined) roundedUnits.reps = Math.round(units.reps);
    if (units.time !== undefined) roundedUnits.time = Math.round(units.time);
    if (units.weight !== undefined) roundedUnits.weight = Math.round(units.weight);

    // Create document ID in format: month_year_workoutname
    const monthYear = getMonthYear(date);
    const docId = `${monthYear}_${exerciseId}`;
    const dayOfMonth = getDayOfMonth(date);

    // Reference to the workout log document
    const workoutLogRef = doc(db, 'Clients', clientId, 'WorkoutLogs', docId);

    // Get existing document if it exists
    const workoutLogDoc = await getDoc(workoutLogRef);
    let existingData: Record<string, any> = {};

    if (workoutLogDoc.exists()) {
      existingData = workoutLogDoc.data();
    }

    // Update or create the log for the specific day
    const updatedLogs = {
      ...existingData,
      [dayOfMonth]: roundedUnits,
    };

    // Calculate new averages
    const averages = calculateAverages(updatedLogs);

    // Update or create the document with logs and averages
    await setDoc(workoutLogRef, {
      ...updatedLogs,
      average: averages,
    });

    return { success: true, message: 'Workout progress logged successfully' };
  } catch (error) {
    console.error('Error logging workout progress:', error);
    throw error;
  }
}; 