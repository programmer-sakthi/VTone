import { Entypo } from '@expo/vector-icons';
import { addMonths, format, subMonths } from 'date-fns';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import InteractiveLineChart from '../../../../components/InteractiveLineChart';
import { processMonthlyData } from '../../../../utils/processWeightProgressData';
import { useWeightProgress } from './WeightLossTrackerWithDetails';

const MonthlyWeightLossTracker = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { monthData, fetchMonthData } = useWeightProgress();

  // Fetch required month data
  useEffect(() => {
    const currentMonthKey = format(currentDate, 'MMMM yyyy').toLowerCase();
    fetchMonthData(currentMonthKey);
  }, [currentDate]);

  // Process monthly data
  const chartData = processMonthlyData(currentDate, monthData);

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  // Format the month header
  const monthHeaderText = format(currentDate, 'MMMM yyyy');

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevMonth}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{monthHeaderText}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextMonth}>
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
        showEveryNthLabel={5}
      />
    </>
  );
};

export default MonthlyWeightLossTracker;
