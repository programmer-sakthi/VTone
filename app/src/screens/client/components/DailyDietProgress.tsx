import { View, Text } from 'react-native';
import React from 'react';

const DailyDietProgress = () => {
  return (
    <View className="bg-gray-80 mb-4 flex-row items-center justify-between rounded-3xl py-8">
      <View className="flex-1 items-center">
        <Text className="text-xs text-gray-300">EATEN</Text>
        <Text className="text-sm font-bold text-white">2680 Kcal</Text>
      </View>
      <View className="flex-1 items-center justify-center">
        <View className="h-36 w-36 items-center justify-center rounded-full bg-red-500">
          <Text className="text-2xl font-bold text-white">1,409</Text>
          <Text className="text-sm font-semibold text-white">left 2500 kcal</Text>
        </View>
      </View>
      <View className="flex-1 items-center">
        <Text className="text-xs text-gray-300">BURNED</Text>
        <Text className="text-sm font-bold text-white">1902 Kcal</Text>
      </View>
    </View>
  );
};

export default DailyDietProgress;
