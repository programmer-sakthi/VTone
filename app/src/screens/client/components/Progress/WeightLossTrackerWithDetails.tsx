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

interface WeightLossTrackerProps {
  clientId: string;
}

const WeightLossTracker = ({ clientId }: WeightLossTrackerProps) => {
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
      if (!clientId) {
        console.error('Client ID not provided');
        return;
      }

      const data = await fetchWeightProgress(clientId, monthKey);
      if (!data) {
        console.error('No weight progress data found');
        return;
      }
      updateMonthData(monthKey, data);
    } catch (error) {
      console.error('Error fetching month data:', error);
    }
  };

  if (!clientId) {
    return (
      <View className="mb-10 rounded-3xl bg-[#24262B] p-4">
        <Text className="text-lg font-bold text-white">Progress</Text>
        <Text className="mt-2 text-gray-300">Client ID not available</Text>
      </View>
    );
  }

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
