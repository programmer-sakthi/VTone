import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const saveCaloriesBurned = async (
  clientId: string,
  date: string,
  caloriesBurned: number
): Promise<{ success: boolean; message: string }> => {
  try {
    if (!clientId || !date || caloriesBurned === undefined) {
      return {
        success: false,
        message: 'Missing required data for saving calories burned',
      };
    }

    const caloriesRef = doc(db, 'Clients', clientId, 'CaloriesBurned', date);
    await setDoc(caloriesRef, { 
      caloriesBurned, 
      date,
      updatedAt: new Date().toISOString()
    });
    
    return { success: true, message: 'Calories burned saved successfully' };
  } catch (error: any) {
    console.error('Error saving calories burned:', error);
    return { success: false, message: error.message };
  }
};

export const getCaloriesBurned = async (
  clientId: string,
  date: string
): Promise<number> => {
  try {
    if (!clientId || !date) {
      console.log('Missing clientId or date for fetching calories burned');
      return 0;
    }

    const caloriesRef = doc(db, 'Clients', clientId, 'CaloriesBurned', date);
    const caloriesDoc = await getDoc(caloriesRef);
    
    if (caloriesDoc.exists()) {
      const data = caloriesDoc.data();
      return data?.caloriesBurned || 0;
    }
    
    return 0;
  } catch (error) {
    console.error('Error fetching calories burned:', error);
    return 0;
  }
}; 