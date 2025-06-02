import { doc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutProgress {
  clientId: string;
  workoutName: string;
  date: string;
  setNumber: number;
  weight: number;
  reps: number;
  timestamp: any;
}

export const fetchWorkoutProgress = async (clientId: string, workoutName: string) => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const monthYearKey = getMonthYearKey();
    const progressDocId = `${monthYearKey}_${workoutName}`;
    const progressRef = doc(clientRef, 'WorkoutProgress', progressDocId);
    
    const progressDoc = await getDoc(progressRef);
    if (!progressDoc.exists()) {
      return null;
    }
    
    return progressDoc.data();
  } catch (error) {
    console.error('Error fetching workout progress:', error);
    throw error;
  }
};

const getMonthYearKey = () => {
  const d = new Date();
  const month = d.toLocaleString('default', { month: 'long' }).toLowerCase();
  const year = d.getFullYear();
  return `${month}_${year}`;
}; 