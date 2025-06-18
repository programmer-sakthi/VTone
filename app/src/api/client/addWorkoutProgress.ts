import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutProgress {
  clientId: string;
  workoutName: string;
  setNumber: number;
  weight: number;
  reps: number;
}

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const getMonthYearKey = () => {
  const d = new Date();
  const month = d.toLocaleString('default', { month: 'long' }).toLowerCase();
  const year = d.getFullYear();
  return `${month}_${year}`;
};

export const addWorkoutProgress = async (progress: WorkoutProgress) => {
  try {
    const clientRef = doc(db, 'Clients', progress.clientId);
    const monthYearKey = getMonthYearKey();
    const today = getToday();
    const progressDocId = `${monthYearKey}_${progress.workoutName}`;
    const progressRef = doc(clientRef, 'WorkoutProgress', progressDocId);

    // Get existing progress data
    const progressDoc = await getDoc(progressRef);
    const existingData = progressDoc.exists() ? progressDoc.data() : {};

    // Update or create the date entry
    const dateData = existingData[today] || { sets: [], reps: [] };
    dateData.sets.push(progress.weight);
    dateData.reps.push(progress.reps);

    // Calculate average for the month
    const allSets = Object.values(existingData)
      .filter((entry: any) => entry.sets && entry.reps)
      .flatMap((entry: any) => entry.sets);
    const allReps = Object.values(existingData)
      .filter((entry: any) => entry.sets && entry.reps)
      .flatMap((entry: any) => entry.reps);

    const average = {
      sets:
        allSets.length > 0
          ? allSets.reduce((a: number, b: number) => a + b, 0) / allSets.length
          : 0,
      reps:
        allReps.length > 0
          ? allReps.reduce((a: number, b: number) => a + b, 0) / allReps.length
          : 0,
    };

    // Update the document
    await setDoc(progressRef, {
      ...existingData,
      [today]: dateData,
      average,
    });

    return true;
  } catch (error) {
    console.error('Error adding workout progress:', error);
    throw error;
  }
};
