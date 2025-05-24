import { collection, doc, getDoc, runTransaction, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebaseConfig';

export type SetReps = {
  weight: number;
  reps: number;
  timestamp: number;
};

type WorkoutLogMap = {
  [workoutName: string]: SetReps[];
};

const MAX_TOTAL_ENTRIES = 500;

export const addWorkoutEntry = async (
  clientId: string,
  workoutName: string,
  weight: number,
  reps: number
): Promise<void> => {
  const workoutLogRef = doc(collection(db, 'Clients', clientId, 'workoutLogs'), 'log'); // Fixed doc ID or use dynamic

  await runTransaction(db, async (transaction) => {
    const logSnap = await transaction.get(workoutLogRef);
    let logData: WorkoutLogMap = {};

    if (logSnap.exists()) {
      logData = logSnap.data() as WorkoutLogMap;
    }

    // Get or create array for the workout name
    if (!logData[workoutName]) {
      logData[workoutName] = [];
    }

    // Add new entry
    const newEntry: SetReps = {
      weight,
      reps,
      timestamp: Date.now(),
    };
    logData[workoutName].push(newEntry);

    // Flatten all entries to compute total
    const allEntries: { workout: string; entry: SetReps }[] = [];
    for (const [workout, entries] of Object.entries(logData)) {
      for (const entry of entries) {
        allEntries.push({ workout, entry });
      }
    }

    // Sort by timestamp (oldest first)
    allEntries.sort((a, b) => a.entry.timestamp - b.entry.timestamp);

    // If over limit, remove oldest
    while (allEntries.length > MAX_TOTAL_ENTRIES) {
      const removed = allEntries.shift(); // remove oldest
      if (removed) {
        const { workout, entry } = removed;
        logData[workout] = logData[workout].filter((e) => e.timestamp !== entry.timestamp);
        // Clean up empty arrays
        if (logData[workout].length === 0) {
          delete logData[workout];
        }
      }
    }

    // Save back updated data
    transaction.set(workoutLogRef, logData);
  });
};

export const getWorkoutEntries = async (
  clientId: string,
  workoutName: string
): Promise<SetReps[]> => {
  const workoutLogRef = doc(collection(db, 'Clients', clientId, 'workoutLogs'), 'log');

  const logSnap = await getDoc(workoutLogRef);

  if (!logSnap.exists()) {
    return []; // No log exists yet
  }

  const logData = logSnap.data() as WorkoutLogMap;

  return logData[workoutName] || [];
};
