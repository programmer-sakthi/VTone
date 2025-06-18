import { Entypo } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import InteractiveLineChart from '../../../../components/InteractiveLineChart';
import { processYearlyData } from '../../../../utils/processWeightProgressData';
import { useWeightProgress } from './WeightLossTrackerWithDetails';

const YearlyWeightLossTracker = () => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const { monthData, fetchMonthData } = useWeightProgress();

  // Fetch required month data
  useEffect(() => {
    // Fetch data for all months in the current year
    for (let month = 0; month < 12; month++) {
      const date = new Date(currentYear, month, 1);
      const monthKey = date
        .toLocaleString('default', { month: 'long', year: 'numeric' })
        .toLowerCase();
      fetchMonthData(monthKey);
    }
  }, [currentYear]);

  // Process yearly data
  const chartData = processYearlyData(currentYear, monthData);

  const prevYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const nextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevYear}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{currentYear}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextYear}>
          <Entypo name="chevron-right" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <InteractiveLineChart
        data={chartData}
        height={220}
        strokeColor="#ff5757"
        fillGradientColors={['#ff5757', '#ff5757', '#24262B']}
        fillOpacities={[0.5, 0.05, 0]}
        unit="kg"
        showEveryNthLabel={1}
      />
    </>
  );
};

export default YearlyWeightLossTracker;
