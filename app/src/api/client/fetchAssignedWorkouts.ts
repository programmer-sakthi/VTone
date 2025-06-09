import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const fetchAssignedWorkouts = async (clientId: string, date: string) => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const assignedWorkoutsRef = collection(clientRef, 'AssignedWorkouts');
    const workoutDoc = await getDoc(doc(assignedWorkoutsRef, date));

    if (!workoutDoc.exists()) {
      console.log('[Firebase] No workout found for date:', date);
      return null;
    }

    const workoutData = workoutDoc.data();
    console.log('[Firebase] Raw workout data:', JSON.stringify(workoutData, null, 2));
    return workoutData;
  } catch (error) {
    console.error('[Firebase] Error fetching assigned workouts:', error);
    throw error;
  }
};

export const fetchAllAssignedWorkouts = async (clientId: string) => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const assignedWorkoutsRef = collection(clientRef, 'AssignedWorkouts');
    const workoutDocs = await getDocs(assignedWorkoutsRef);

    const workouts: { [key: string]: any } = {};
    workoutDocs.forEach((doc) => {
      workouts[doc.id] = doc.data();
    });

    console.log('[Firebase] All workouts data:', JSON.stringify(workouts, null, 2));
    return workouts;
  } catch (error) {
    console.error('[Firebase] Error fetching all assigned workouts:', error);
    throw error;
  }
}; 