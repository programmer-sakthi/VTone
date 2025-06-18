import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

/**
 * Updates the daily calorie goal for a client in Firestore.
 * @param clientId - The client's document ID.
 * @param caloriGoal - The new calorie goal (string or number).
 */
export const handleSetCalorieGoal = async (clientId: string, caloriGoal: string | number) => {
  if (!clientId) throw new Error('Client ID is required');
  if (!caloriGoal) throw new Error('Calorie goal is required');

  const clientRef = doc(db, 'Clients', clientId);

  await updateDoc(clientRef, {
    'goals.dailyCalories': Number(caloriGoal),
  });
};
