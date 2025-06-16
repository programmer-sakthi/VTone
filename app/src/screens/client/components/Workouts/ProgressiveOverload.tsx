import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import {
  fetchWorkoutProgress,
  getNextMonthYear,
  getPreviousMonthYear,
} from '~/api/client/fetchWorkoutProgress';
import InteractiveLineChart from '~/components/InteractiveLineChart';

interface ProgressiveOverloadProps {
  clientId: string;
  workoutName: string;
}

interface MonthlyData {
  labels: string[];
  values: number[];
  monthYear: string;
}

interface YearlyData {
  labels: string[];
  values: number[];
  year: string;
}

const ProgressiveOverload = ({ clientId, workoutName }: ProgressiveOverloadProps) => {
  const [chartData, setChartData] = useState<{ labels: string[]; values: number[] } | null>(null);
  const [unit, setUnit] = useState<'kg' | 'reps' | 'sec'>('kg');
  const [viewType, setViewType] = useState<'monthly' | 'yearly'>('monthly');
  const [currentMonthYear, setCurrentMonthYear] = useState<string>('');
  const [currentYear, setCurrentYear] = useState<string>(new Date().getFullYear().toString());
  const [hasData, setHasData] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const loadProgress = async () => {
      setIsLoading(true);
      try {
        const progress = await fetchWorkoutProgress(
          clientId,
          workoutName,
          viewType,
          viewType === 'monthly'
            ? currentMonthYear
            : `${currentMonthYear.split('_')[0]}_${currentYear}`
        );

        if (!progress) {
          setHasData(false);
          setChartData(null);
          return;
        }

        if (viewType === 'monthly') {
          const monthlyData = progress as MonthlyData;
          if (monthlyData.values.length === 0) {
            setHasData(false);
            setChartData(null);
            return;
          }
          setCurrentMonthYear(monthlyData.monthYear);
          setChartData({ labels: monthlyData.labels, values: monthlyData.values });
          setHasData(true);
        } else {
          const yearlyData = progress as YearlyData;
          if (yearlyData.values.length === 0 || yearlyData.values.every((v) => v === 0)) {
            setHasData(false);
            setChartData(null);
            return;
          }
          setCurrentYear(yearlyData.year);
          setChartData({ labels: yearlyData.labels, values: yearlyData.values });
          setHasData(true);
        }
      } catch (error) {
        console.error('Error loading workout progress:', error);
        setHasData(false);
        setChartData(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadProgress();
  }, [clientId, workoutName, viewType, currentMonthYear, currentYear]);

  const handlePrevious = () => {
    if (viewType === 'monthly') {
      setCurrentMonthYear(getPreviousMonthYear(currentMonthYear));
    } else {
      setCurrentYear((parseInt(currentYear) - 1).toString());
    }
  };

  const handleNext = () => {
    if (viewType === 'monthly') {
      setCurrentMonthYear(getNextMonthYear(currentMonthYear));
    } else {
      setCurrentYear((parseInt(currentYear) + 1).toString());
    }
  };

  const formatDisplayDate = () => {
    if (viewType === 'monthly') {
      const [month, year] = currentMonthYear.split('_');
      return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
    }
    return currentYear;
  };

  return (
    <View className="mt-6 rounded-2xl bg-gray-90 p-4">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-white">Progress Over Time</Text>
        <View className="flex-row items-center space-x-2">
          <TouchableOpacity
            onPress={() => setViewType('monthly')}
            className={`rounded-full px-3 py-1 ${
              viewType === 'monthly' ? 'bg-red-500' : 'bg-gray-700'
            }`}>
            <Text className="text-white">Monthly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewType('yearly')}
            className={`rounded-full px-3 py-1 ${
              viewType === 'yearly' ? 'bg-red-500' : 'bg-gray-700'
            }`}>
            <Text className="text-white">Yearly</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="mb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={handlePrevious} className="p-2">
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-white">{formatDisplayDate()}</Text>
        <TouchableOpacity onPress={handleNext} className="p-2">
          <Ionicons name="chevron-forward" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="h-[200px] items-center justify-center">
          <ActivityIndicator size="large" color="#ff5757" />
        </View>
      ) : hasData && chartData ? (
        <InteractiveLineChart
          data={chartData}
          unit={unit}
          height={200}
          strokeColor="#ff5757"
          fillGradientColors={['#ff5757', '#ff5757', '#24262B']}
          fillOpacities={[0.5, 0.05, 0]}
        />
      ) : (
        <View className="h-[200px] items-center justify-center">
          <Text className="text-lg text-gray-400">No data found for this period</Text>
        </View>
      )}
    </View>
  );
};

export default ProgressiveOverload;
