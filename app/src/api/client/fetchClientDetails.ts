import { doc, getDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface ClientDetails {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profileImage?: string;
  goals: {
    targetWeight: number;
    dailyCalories: number;
    timeframe: {
      weeks: number;
    };
    macros: {
      carbs: number;
      fat: number;
      protein: number;
    };
  };
  accessories: string[];
  workoutPlanId: string;
  workoutPlanIdList: any[];
  attendance: any[];
  points: number;
  trainerRef: any;
}

export const fetchClientDetails = async (clientId: string): Promise<ClientDetails | null> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    const clientDoc = await getDoc(clientRef);

    if (!clientDoc.exists()) {
      throw new Error('Client not found');
    }

    const data = clientDoc.data();
    const clientData: ClientDetails = {
      id: clientDoc.id,
      name: data.name || '',
      phone: data.phone || '',
      gender: data.gender || '',
      weight: data.weight || 0,
      height: data.height || 0,
      profileImage: data.profileImage || process.env.PUBLIC_DEFAULT_PROFILE_PIC,
      goals: {
        targetWeight: data.goals?.targetWeight || 0,
        dailyCalories: data.goals?.dailyCalories || 0,
        timeframe: {
          weeks: data.goals?.timeframe?.weeks || 0,
        },
        macros: {
          carbs: data.goals?.macros?.carbs || 0,
          fat: data.goals?.macros?.fat || 0,
          protein: data.goals?.macros?.protein || 0,
        },
      },
      accessories: data.accessories || [],
      workoutPlanId: data.workoutPlanId || '',
      workoutPlanIdList: data.workoutPlanIdList || '',
      points: data.points || 0,
      attendance: data.attendance || [],
      trainerRef: data.trainer || '',
    };

    return clientData;
  } catch (error) {
    console.error('Error fetching client details:', error);
    throw error;
  }
};
