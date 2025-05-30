import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface ExerciseSet {
  reps: string;
  weight: string;
}

interface Exercise {
  workoutName: string;
  sets: ExerciseSet[];
}

interface WorkoutPlanEntry {
  date: string;
  workoutPlanId: string;
  exercises?: Exercise[];
}

/**
 * Assigns or updates a workout plan for a client on a specific date,
 * maintaining a rolling 3-month history (max 90 entries).
 * If an entry for the date exists, it is updated; otherwise, a new entry is added.
 */
export const assignWorkoutPlanToClient = async (
  clientId: string,
  date: string,
  workoutPlanId: string,
  exercises?: Exercise[]
) => {
  const clientRef = doc(db, "Clients", clientId);
  const clientSnap = await getDoc(clientRef);
  const prevList: WorkoutPlanEntry[] = clientSnap.exists()
    ? clientSnap.data().workoutPlanIdList ?? []
    : [];

  // Update if date exists, else add new
  let found = false;
  let newList = prevList.map((entry) => {
    if (entry.date === date) {
      found = true;
      // Keep existing exercises if no new exercises provided
      return { 
        date, 
        workoutPlanId,
        exercises: exercises || entry.exercises 
      };
    }
    return entry;
  });

  if (!found) {
    newList = [...newList, { 
      date, 
      workoutPlanId,
      exercises 
    }];
  }

  // Sort by date and keep only the latest 90 entries
  newList = newList
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-90);

  await updateDoc(clientRef, { workoutPlanIdList: newList });

  return { success: true, message: "Workout plan assigned successfully" };
};