import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface WorkoutPlan {
  id: string;
  date: string;
  lastEditor: string;
  trainerId: string;
  workoutPlanId: string;
  workoutPlanName: number;
  workoutPlanPicture: string;
  workoutPlanTime: string;
  excercies: any[];
}

const fetchDetailed = async (excercies: any[]) => {
  let workoutsData = [];

  for (let i = 0; i < excercies.length; i++) {
    const clientRef = doc(db, 'Workouts', excercies[i].workoutName);
    const clientDoc = await getDoc(clientRef);
    const data = clientDoc.data();
    workoutsData.push({ ...data, ...excercies[i] });
  }
  return workoutsData;
};

export const fetchWorkoutPanDetails = async (workoutId: string): Promise<WorkoutPlan | null> => {
  try {
    const clientRef = doc(db, 'WorkoutPlan', workoutId);
    const clientDoc = await getDoc(clientRef);

    if (!clientDoc.exists()) {
      throw new Error('Plan not found');
    }

    const data = clientDoc.data();
    const detailedExcercise = await fetchDetailed(data.exercises);
    const workoutPlanData: WorkoutPlan = {
      id: clientDoc.id,
      date: data.date || '',
      lastEditor: data.lastEditor || '',
      trainerId: data.trainerId || '',
      workoutPlanId: data.workoutPlanId || '',
      workoutPlanName: data.workoutPlanName || '',
      workoutPlanPicture: data.workoutPlanPicture || '',
      workoutPlanTime: data.workoutPlanTime || '',
      excercies: detailedExcercise || [],
    };

    return workoutPlanData;
  } catch (error) {
    console.error('Error fetching client details:', error);
    throw error;
  }
};
