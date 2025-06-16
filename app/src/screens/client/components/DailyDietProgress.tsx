import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getCaloriesBurned } from '~/api/client/caloriesBurned';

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
    <View className="mb-4 flex-row items-center justify-between rounded-3xl bg-gray-80 py-8">
      <View className="flex-1 items-center">
        <Text className="text-xs text-gray-300">EATEN</Text>
        <Text className="text-sm font-bold text-white">{currentCalories} Kcal</Text>
      </View>
      <View className="flex-1 items-center justify-center">
        <View className="h-36 w-36 items-center justify-center rounded-full bg-red-500">
          <Text className="text-2xl font-bold text-white">{remainingCalories}</Text>
          <Text className="text-sm font-semibold text-white">left {targetCalories} kcal</Text>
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
