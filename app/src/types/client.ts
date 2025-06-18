export interface ClientDetails {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  profileImage: string;
  isOnboardingDone: boolean;
  trainer: any;
  gender: string;
  height: number;
  weight: number;
  workoutPlanId: string;
  workoutPlanIdList: Array<{
    date: string;
    workoutPlanId: string;
    exercises: Array<{
      workoutName: string;
      sets: Array<{
        reps: string;
        weight: string;
      }>;
    }>;
  }>;
  dietPlanId: string;
  goals: {
    targetWeight: number;
    dailyCalories: number;
    macros: {
      protein: number;
      carbs: number;
      fat: number;
    };
    timeframe: {
      weeks: number;
    };
  };
  feeDetails: {
    plan: string;
    lastFeeDate: string;
  };
  Hydration: {
    date: string;
    glassCount: number;
    targetGlassCount: number;
  };
  accessories: any[];
}
