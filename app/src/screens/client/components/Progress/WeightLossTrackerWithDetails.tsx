import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { fetchWeightProgress } from '../../../../api/client/fetchWeightProgress';
import MonthlyWeightLossTracker from './MonthlyWeightLossTracker';
import WeeklyWeightLossTracker from './WeeklyWeightLossTracker';
import YearlyWeightLossTracker from './YearlyWeightLossTracker';

interface WeightProgressData {
  [key: string]: number;
  average: number;
}

interface WeightProgressContextType {
  monthData: { [key: string]: WeightProgressData };
  updateMonthData: (monthKey: string, data: WeightProgressData) => void;
  fetchMonthData: (monthKey: string) => Promise<void>;
}

const WeightProgressContext = createContext<WeightProgressContextType | null>(null);

export const useWeightProgress = () => {
  const context = useContext(WeightProgressContext);
  if (!context) {
    throw new Error('useWeightProgress must be used within a WeightProgressProvider');
  }
  return context;
};

const WeightLossTracker = () => {
  const [activeTab, setActiveTab] = useState('weekly');
  const [monthData, setMonthData] = useState<{ [key: string]: WeightProgressData }>({});

  const updateMonthData = (monthKey: string, data: WeightProgressData) => {
    setMonthData((prev) => ({
      ...prev,
      [monthKey]: data,
    }));
  };

  const fetchMonthData = async (monthKey: string) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.error('User ID not found in AsyncStorage');
        return;
      }

      const data = await fetchWeightProgress(userId, monthKey);
      if (data) {
        updateMonthData(monthKey, data);
      }
    } catch (error) {
      console.error('Error fetching month data:', error);
    }
  };

  return (
    <WeightProgressContext.Provider value={{ monthData, updateMonthData, fetchMonthData }}>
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
    </WeightProgressContext.Provider>
  );
};

export default WeightLossTracker;
