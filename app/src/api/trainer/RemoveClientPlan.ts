import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

export const removeClientPlan = async (
  clientId: string,
  planType: 'workout' | 'diet'
): Promise<{ success: boolean; message: string }> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const updateObj: any = {};
    if (planType === 'workout') {
      updateObj['workoutPlanId'] = null;
    } else {
      updateObj['dietPlanId'] = null;
    }
    await updateDoc(clientRef, updateObj);
    return { success: true, message: 'Plan removed successfully' };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
};
