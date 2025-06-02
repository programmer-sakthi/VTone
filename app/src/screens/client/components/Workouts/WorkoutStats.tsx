import { Text, View } from 'react-native';

interface WorkoutStatsProps {
  minutes: number;
  calories: number;
  sets: string;
}

const WorkoutStats = ({ minutes, calories, sets }: WorkoutStatsProps) => {
  return (
    <View className="mb-6 h-fit flex-row justify-around py-4">
      <View className="items-center">
        <Text className="text-2xl font-semibold text-white">{minutes}</Text>
        <Text className="text-sm text-gray-400">Minutes</Text>
      </View>
      <View className="h-full w-px bg-gray-400" />
      <View className="items-center">
        <Text className="text-2xl font-semibold text-white">{calories}</Text>
        <Text className="text-sm text-gray-400">Calories</Text>
      </View>
      <View className="h-full w-px bg-gray-400" />
      <View className="items-center">
        <Text className="text-2xl font-semibold text-white">{sets}</Text>
        <Text className="text-sm text-gray-400">Sets</Text>
      </View>
    </View>
  );
};

export default WorkoutStats;
