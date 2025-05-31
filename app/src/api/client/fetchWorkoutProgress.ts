import { collection, doc, getDocs, orderBy, query, where } from 'firebase/firestore';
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
    const clientRef = doc(db, 'clients', clientId);
    const progressRef = collection(clientRef, 'WorkoutProgress');
    
    const q = query(
      progressRef,
      where('workoutName', '==', workoutName),
      orderBy('timestamp', 'asc')
    );
    
    const querySnapshot = await getDocs(q);
    const progress: WorkoutProgress[] = [];
    
    querySnapshot.forEach((doc) => {
      progress.push(doc.data() as WorkoutProgress);
    });
    
    return progress;
  } catch (error) {
    console.error('Error fetching workout progress:', error);
    throw error;
  }
}; 