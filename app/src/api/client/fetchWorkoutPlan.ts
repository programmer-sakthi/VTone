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
    // Return null if workoutId is empty or undefined\
    if (!workoutId) {
      return null;
    }

    const workoutPlanRef = doc(db, 'WorkoutPlan', workoutId);
    const workoutPlanDoc = await getDoc(workoutPlanRef);

    if (!workoutPlanDoc.exists()) {
      return null;
    }

    const data = workoutPlanDoc.data();
    const detailedExcercise = await fetchDetailed(data.exercises || []);
    const workoutPlanData: WorkoutPlan = {
      id: workoutPlanDoc.id,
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
    console.error('Error fetching workout plan details:', error);
    return null;
  }
};
