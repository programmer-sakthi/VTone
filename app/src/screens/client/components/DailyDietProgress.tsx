import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getCaloriesBurned } from '~/api/client/caloriesBurned';

interface Macro {
  carbs: number;
  fat: number;
  protein: number;
}
interface DailyDietProgressProps {
  currentCalories: number;
  targetCalories: number;
  clientId: string;
  selectedDate: string;
}

const DailyDietProgress: React.FC<DailyDietProgressProps> = ({
  currentCalories,
  targetCalories,
  clientId,
  selectedDate,
}) => {
  const [burnedCalories, setBurnedCalories] = useState(0);
  useEffect(() => {
    const fetchCaloriesBurned = async () => {
      if (!clientId || !selectedDate) {
        setBurnedCalories(0);
        return;
      }

      try {
        const calories = await getCaloriesBurned(clientId, selectedDate);
        setBurnedCalories(calories);
      } catch (error) {
        console.error('Error fetching calories burned:', error);
        setBurnedCalories(0);
      }
    };

    fetchCaloriesBurned();
  }, [clientId, selectedDate]);

  const remainingCalories = Math.max(0, targetCalories - currentCalories);

  return (
    <View className=" flex-row items-center justify-between rounded-3xl bg-gray-80 py-8">
      <View className="flex-1 items-center">
        <Text className="text-xs text-gray-300">TARGET</Text>
        <Text className="text-sm font-bold text-white">{targetCalories} Kcal</Text>
      </View>
      <View className="flex-1 items-center justify-center">
        <View className="h-32 w-32 items-center justify-center rounded-full bg-red-500">
          <Text className="text-2xl font-bold text-white">{currentCalories} Kcal</Text>
          <Text className="text-xs font-light text-white">left {remainingCalories} kcal</Text>
        </View>
      </View>
      <View className="flex-1 items-center">
        <Text className="text-xs text-gray-300">BURNED</Text>
        <Text className="text-sm font-bold text-white">{burnedCalories} Kcal</Text>
      </View>
    </View>
  );
};

export default DailyDietProgress;
