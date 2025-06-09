import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutUnit {
  reps?: number;
  time?: number;
  weight?: number;
}

interface WorkoutLog {
  [day: string]: WorkoutUnit;
  average?: WorkoutUnit;
}

export const fetchWorkoutProgress = async (clientId: string, workoutName: string) => {
  try {
    console.log('Fetching workout progress with params:', { clientId, workoutName });
    
    const monthYear = getMonthYearKey();
    const docId = `${monthYear}_${workoutName}`;
    console.log('Generated docId:', docId);
    
    const workoutLogRef = doc(db, 'Clients', clientId, 'WorkoutLogs', docId);
    console.log('Document reference created');
    
    const workoutLogDoc = await getDoc(workoutLogRef);
    console.log('Document exists:', workoutLogDoc.exists());
    
    if (!workoutLogDoc.exists()) {
      console.log('No document found for:', docId);
      return null;
    }
    
    const data = workoutLogDoc.data() as WorkoutLog;
    console.log('Retrieved data:', data);
    return data;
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