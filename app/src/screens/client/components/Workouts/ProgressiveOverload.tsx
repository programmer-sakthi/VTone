import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { fetchWorkoutProgress } from '~/api/client/fetchWorkoutProgress';
import InteractiveLineChart from '~/components/InteractiveLineChart';

interface ProgressiveOverloadProps {
  clientId: string;
  workoutName: string;
}

const ProgressiveOverload = ({ clientId, workoutName }: ProgressiveOverloadProps) => {
  const [chartData, setChartData] = useState<{ labels: string[]; values: number[] } | null>(null);
  const [unit, setUnit] = useState<'kg' | 'reps' | 'sec'>('kg');

  useEffect(() => {
    const loadProgress = async () => {
      try {
        console.log('Loading progress for:', { clientId, workoutName });
        const progress = await fetchWorkoutProgress(clientId, workoutName);
        console.log('Fetched progress:', progress);

        if (!progress) {
          console.log('No progress data found');
          return;
        }

        // Remove the 'average' field if it exists
        const { average, ...logs } = progress;
        console.log('Logs after removing average:', logs);

        // Convert logs to arrays for the chart
        const days = Object.keys(logs).sort((a, b) => parseInt(a) - parseInt(b));
        const values: number[] = [];
        let currentUnit: 'kg' | 'reps' | 'sec' = 'kg';

        days.forEach((day) => {
          const dayData = logs[day];
          if (dayData.weight !== undefined) {
            values.push(dayData.weight);
            currentUnit = 'kg';
          } else if (dayData.reps !== undefined) {
            values.push(dayData.reps);
            currentUnit = 'reps';
          } else if (dayData.time !== undefined) {
            values.push(dayData.time);
            currentUnit = 'sec';
          }
        });

        console.log('Processed values:', values);
        console.log('Selected unit:', currentUnit);

        if (values.length > 0) {
          const newChartData = {
            labels: days,
            values: values,
          };
          console.log('Setting new chart data:', newChartData);
          setChartData(newChartData);
          setUnit(currentUnit);
        } else {
          console.log('No valid values found to display');
        }
      } catch (error) {
        console.error('Error loading workout progress:', error);
      }
    };

    loadProgress();
  }, [clientId, workoutName]);

  // Add a separate useEffect to log state changes
  useEffect(() => {
    console.log('Chart data updated:', chartData);
    console.log('Unit updated:', unit);
  }, [chartData, unit]);

  if (!chartData) return null;

  return (
    <View className="mt-6 rounded-2xl bg-gray-90 p-4">
      <Text className="mb-4 text-lg font-bold text-white">Progress Over Time</Text>
      <InteractiveLineChart
        data={chartData}
        unit={unit}
        height={200}
        strokeColor="#ff5757"
        fillGradientColors={['#ff5757', '#ff5757', '#24262B']}
        fillOpacities={[0.5, 0.05, 0]}
      />
    </View>
  );
};

export default ProgressiveOverload;
