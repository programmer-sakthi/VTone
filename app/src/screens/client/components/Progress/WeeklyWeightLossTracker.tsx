import { Entypo } from '@expo/vector-icons';
import { addDays, endOfWeek, format, startOfWeek, subDays } from 'date-fns';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import InteractiveLineChart from '../../../../components/InteractiveLineChart';
import { processWeeklyData } from '../../../../utils/processWeightProgressData';
import { useWeightProgress } from './WeightLossTrackerWithDetails';

// week starts on monday and ends on sunday

const WeeklyWeightLossTracker = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { monthData, fetchMonthData } = useWeightProgress();

  // Get week range
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Start on Monday
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 }); // End on Sunday

  // Fetch required month data
  useEffect(() => {
    const currentMonthKey = format(currentDate, 'MMMM yyyy').toLowerCase();
    const prevMonthKey = format(subDays(currentDate, 7), 'MMMM yyyy').toLowerCase();

    fetchMonthData(currentMonthKey);
    if (currentMonthKey !== prevMonthKey) {
      fetchMonthData(prevMonthKey);
    }
  }, [currentDate]);

  // Process weekly data
  const chartData = processWeeklyData(currentDate, monthData);

  const prevWeek = () => {
    setCurrentDate(subDays(currentDate, 7));
  };

  const nextWeek = () => {
    setCurrentDate(addDays(currentDate, 7));
  };

  // Format the date range display
  const dateRangeText = `${format(weekStart, 'd MMM')} - ${format(weekEnd, 'd MMM')}`;

  return (
    <>
      <View className="mb-0 mt-4 flex-row items-center justify-between">
        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={prevWeek}>
          <Entypo name="chevron-left" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-xl font-bold text-white">{dateRangeText}</Text>

        <TouchableOpacity className="rounded-lg bg-black/50 p-2" onPress={nextWeek}>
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

export default WeeklyWeightLossTracker;
