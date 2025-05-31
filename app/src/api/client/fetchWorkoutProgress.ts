import { collection, doc, getDocs, query, where } from 'firebase/firestore';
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
      where('workoutName', '==', workoutName)
    );
    
    const querySnapshot = await getDocs(q);
    const progress: WorkoutProgress[] = [];
    
    querySnapshot.forEach((doc) => {
      progress.push(doc.data() as WorkoutProgress);
    });
    
    // Sort the progress array by timestamp in memory
    return progress.sort((a, b) => {
      const timeA = a.timestamp?.toDate?.() || new Date(0);
      const timeB = b.timestamp?.toDate?.() || new Date(0);
      return timeA.getTime() - timeB.getTime();
    });
  } catch (error) {
    console.error('Error fetching workout progress:', error);
    throw error;
  }
}; 