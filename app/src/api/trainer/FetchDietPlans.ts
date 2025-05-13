import { collection, getDocs } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

// Define the DietPlan interface
interface DietPlan {
  id: string;
  dietPlanName: string;
  dietPlanPicture: string;
  dietFileUrl: string;
  trainerId: string;
  lastEditor: string;
}

/**
 * Fetches all diet plans from Firestore.
 * @returns A promise resolving to an object with success status, data array, and message.
 */
export const fetchAllDietPlans = async (): Promise<{
  success: boolean;
  data: DietPlan[];
}> => {
  try {
    // Reference to the 'DietPlan' collection
    const dietPlansCollection = collection(db, 'DietPlan');
    const dietPlansSnapshot = await getDocs(dietPlansCollection);

    if (dietPlansSnapshot.empty) {
      return {
        success: true,
        data: [],
      };
    }

    // Map through the documents and extract data
    const dietPlans: DietPlan[] = dietPlansSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        dietPlanName: data.dietPlanName,
        dietPlanPicture: data.dietPlanPicture,
        dietFileUrl: data.dietFileUrl,
        trainerId: data.trainerId,
        lastEditor: data.lastEditor,
      };
    });

    return {
      success: true,
      data: dietPlans,
    };
  } catch (error: any) {
    console.error('Error fetching diet plans:', error);
    return {
      success: false,
      data: [],
    };
  }
};