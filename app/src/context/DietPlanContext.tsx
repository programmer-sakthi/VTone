import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useState } from 'react';
import { getMeals } from '~/api/client/meals';

interface MealItem {
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  food_description?: string;
  food_id?: string;
  food_type?: string;
  food_url?: string;
}

interface MealData {
  [key: string]: MealItem[];
}

interface DietPlanContextType {
  meals: MealData;
  setMeals: (meals: MealData) => void;
  date: Date;
  setDate: (date: Date) => void;
  fetchMealsForDate: (userId: string, date: Date) => Promise<void>;
  isLoading: boolean;
  refreshMeals: () => Promise<void>;
}

const DietPlanContext = createContext<DietPlanContextType | undefined>(undefined);

export const DietPlanProvider = ({ children }: { children: ReactNode }) => {
  const [meals, setMeals] = useState<MealData>({
    Breakfast: [],
    Lunch: [],
    Dinner: [],
  });
  const [date, setDate] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const fetchMealsForDate = async (userId: string, forDate: Date) => {
    setIsLoading(true);
    try {
      const dateStr = forDate.toISOString().split('T')[0];
      const mealsData = await getMeals(userId, dateStr);
      const updatedMeals = {
        Breakfast: mealsData?.Breakfast || [],
        Lunch: mealsData?.Lunch || [],
        Dinner: mealsData?.Dinner || [],
        ...(mealsData || {}),
      };
      setMeals(updatedMeals);
    } catch (error) {
      console.error('Error fetching meals for selected date:', error);
      setMeals({
        Breakfast: [],
        Lunch: [],
        Dinner: [],
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshMeals = async () => {
    const userId = await AsyncStorage.getItem('userId');
    if (userId) {
      await fetchMealsForDate(userId, date);
    }
  };

  const value = {
    meals,
    setMeals,
    date,
    setDate,
    fetchMealsForDate,
    isLoading,
    refreshMeals,
  };

  return <DietPlanContext.Provider value={value}>{children}</DietPlanContext.Provider>;
};

export const useDietPlan = () => {
  const context = useContext(DietPlanContext);
  if (context === undefined) {
    throw new Error('useDietPlan must be used within a DietPlanProvider');
  }
  return context;
};
