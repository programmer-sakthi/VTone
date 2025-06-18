import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

interface OnboardingData {
  gender: string;
  weight: number;
  height: number;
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
}

export const completeOnboarding = async (clientId: string, data: OnboardingData): Promise<void> => {
  try {
    const clientRef = doc(db, 'Clients', clientId);
    await updateDoc(clientRef, {
      gender: data.gender,
      weight: data.weight,
      height: data.height,
      goals: data.goals,
      isOnboardingDone: true,
    });
  } catch (error) {
    console.error('Error completing onboarding:', error);
    throw error;
  }
};
