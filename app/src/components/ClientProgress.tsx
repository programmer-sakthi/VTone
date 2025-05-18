import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Svg, { Circle } from 'react-native-svg';

const screenWidth = Dimensions.get('window').width;

const hydrationChartData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      data: [0.5, 1.0, 0.9, 1.3, 1.2, 1.8, 1.3],
      color: () => `#3b82f6`,
      strokeWidth: 2,
    },
  ],
};

const chartConfig = {
  backgroundGradientFrom: '#e0f2fe',
  backgroundGradientTo: '#bae6fd',
  decimalPlaces: 1,
  color: () => '#1e40af', // axis color
  labelColor: () => '#1e40af',
  propsForDots: {
    r: '5',
    strokeWidth: '2',
    stroke: '#2563eb',
  },
};

const HydrationChart = () => {
  return (
    <LineChart
      data={{
        labels: [], // no x-axis labels
        datasets: [
          {
            data: [0.5, 1.0, 0.9, 1.3, 1.2, 1.8, 1.3],
            color: () => `#3b82f6`,
            strokeWidth: 2,
          },
        ],
      }}
      width={screenWidth * 0.48}
      height={150}
      chartConfig={{
        backgroundGradientFrom: '#e0f2fe',
        backgroundGradientTo: '#bae6fd',
        decimalPlaces: 1,
        color: () => `transparent`, // hides axis stroke color
        labelColor: () => `transparent`, // hides text labels
        propsForDots: {
          r: '5',
          strokeWidth: '2',
          stroke: '#2563eb',
        },
      }}
      bezier
      withInnerLines={false}
      withOuterLines={false}
      withHorizontalLabels={false}
      withVerticalLabels={false}
      style={{
        borderRadius: 12,
      }}
    />
  );
};

export default function ClientProgress({ navigation }: any) {
  const totalCalories = 2500;
  const remainingCalories = 1409;
  const progress = ((totalCalories - remainingCalories) / totalCalories) * 100;
  const hydrationData = [0.5, 1.0, 0.9, 1.3, 1.2, 1.8, 1.3];

  return (
    <View className="flex-row justify-between">
      <TouchableOpacity
        className="w-[48%] rounded-2xl bg-[#5590FD] p-4"
        onPress={() => navigation.navigate('HydrationTracker')}>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-white">Hydration</Text>
          <Text className="text-lg text-white">💧</Text>
        </View>
        <View className="flex-1 justify-center">
          <View className="mb-4 h-16 w-full rounded-xl bg-white/20" />
        </View>
        <Text className="text-lg font-bold text-white">1.3 L</Text>
        <Text className="text-xs text-white/80">Daily Goal 3L</Text>
      </TouchableOpacity>

      {/* Calorie Card */}
      <View className="w-[48%] rounded-2xl bg-[#1c1c1e] p-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-sm font-semibold text-white">Calorie</Text>
          <Text className="text-lg text-white">🔥</Text>
        </View>
        <View className="items-center justify-center">
          <Svg height="100" width="100" viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="40" stroke="#2e2e30" strokeWidth="10" fill="none" />
            <Circle
              cx="50"
              cy="50"
              r="40"
              stroke="#ef4444"
              strokeWidth="10"
              strokeDasharray={`${(progress / 100) * 251}, 251`}
              strokeLinecap="round"
              fill="none"
              rotation="-90"
              origin="50, 50"
            />
          </Svg>
          <Text className="absolute text-lg font-bold text-white">{remainingCalories}</Text>
          <Text className="absolute top-[55px] text-xs text-white">left {totalCalories} kcal</Text>
        </View>
      </View>
    </View>
  );
}
