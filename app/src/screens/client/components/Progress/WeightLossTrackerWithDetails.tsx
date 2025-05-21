import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MonthlyWeightLossTracker from './MonthlyWeightLossTracker';
import WeeklyWeightLossTracker from './WeeklyWeightLossTracker';
import YearlyWeightLossTracker from './YearlyWeightLossTracker';

const WeightLossTracker = () => {
  const [activeTab, setActiveTab] = useState('weekly');

  return (
    <View className="mb-10 rounded-3xl bg-[#24262B] p-4">
      <Text className="text-lg font-bold text-white">Progress</Text>

      <View className="mt-2 flex-row items-center justify-between">
        <Text className="text-gray-300">Weight Loss</Text>

        <View className="flex-row">
          <TouchableOpacity
            onPress={() => setActiveTab('weekly')}
            className={`${activeTab === 'weekly' ? 'bg-red-500' : ''} rounded-full px-4 py-1`}>
            <Text className="text-white">Weekly</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('monthly')}
            className={`${activeTab === 'monthly' ? 'bg-red-500' : ''} rounded-full px-4 py-1`}>
            <Text className="text-white">Monthly</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('yearly')}
            className={`${activeTab === 'yearly' ? 'bg-red-500' : ''} rounded-full px-4 py-1`}>
            <Text className="text-white">Yearly</Text>
          </TouchableOpacity>
        </View>
      </View>

      {activeTab === 'weekly' && <WeeklyWeightLossTracker />}
      {activeTab === 'monthly' && <MonthlyWeightLossTracker />}
      {activeTab === 'yearly' && <YearlyWeightLossTracker />}

      <View className="mt-2 items-center justify-center">
        <View className="h-1 w-10 rounded-full bg-zinc-700" />
      </View>
    </View>
  );
};

export default WeightLossTracker;
