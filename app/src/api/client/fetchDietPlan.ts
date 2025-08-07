import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface DietPlanResponse {
  success: boolean;
  data: {
    fileUrl: string;
    dietPlanPicture:string;
  };
  message: string;
}

export const fetchDietPlan = async (): Promise<DietPlanResponse> => {
  try {
    // Get userId from AsyncStorage
    const userId = await AsyncStorage.getItem('userId');

    if (!userId) {
      return {
        success: false,
        data: {
        fileUrl:'',
        dietPlanPicture:''
      },
        message: 'User ID not found. Please login again.',
      };
    }

    // Get client document
    const clientDoc = await getDoc(doc(db, 'Clients', userId));

    if (!clientDoc.exists()) {
      return {
        success: false,
        data: {
        fileUrl:'',
        dietPlanPicture:''
      },
        message: 'Client not found.',
      };
    }

    const clientData = clientDoc.data();
    const dietPlanId = clientData.dietPlanId;

    if (!dietPlanId) {
      return {
        success: false,
        data: {
        fileUrl:'',
        dietPlanPicture:''
      },
        message: 'No diet plan assigned. Please ask your trainer to assign a diet plan.',
      };
    }

    // Get diet plan document
    const dietPlanDoc = await getDoc(doc(db, 'DietPlan', dietPlanId));

    if (!dietPlanDoc.exists()) {
      return {
        success: false,
        data: {
        fileUrl:'',
        dietPlanPicture:''
      },
        message: 'Diet plan not found.',
      };
    }

    const dietPlanData = dietPlanDoc.data();
    const fileUrl = dietPlanData.dietFileUrl;
    const dietPlanPicture = dietPlanData.dietPlanPicture;

    if (!fileUrl) {
      return {
        success: false,
        data: {
        fileUrl:'',
        dietPlanPicture:''
      },
        message: 'Diet plan file URL not found.',
      };
    }

    return {
      success: true,
      data: {
        fileUrl,
        dietPlanPicture
      },
      message:"Diet plan fetch successfull"
    };
  } catch (error) {
    console.error('Error fetching diet plan:', error);
    return {
      success: false,
      data: {
        fileUrl:'',
        dietPlanPicture:''
      },
      message: 'Failed to fetch diet plan. Please try again later.',
    };
  }
};
