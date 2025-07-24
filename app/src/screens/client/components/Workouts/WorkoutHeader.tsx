import { Text, View } from 'react-native';

interface WorkoutHeaderProps {
  exerciseCount: number;
  workoutPlanName: string;
  date: string;
}

const WorkoutHeader = ({ exerciseCount, workoutPlanName, date }: WorkoutHeaderProps) => {
  return (
    <View className="mb-4 rounded-2xl bg-black/0 p-4">
      <Text className="mb-2 self-center rounded-lg border border-white px-3 py-1 text-center text-sm text-white">
        {exerciseCount} WORKOUTS
      </Text>
      <Text className="text-center text-5xl font-bold text-white">{workoutPlanName}</Text>
      <Text className="mt-1 text-center text-lg text-gray-300">{date}</Text>
    </View>
  );
};

export default WorkoutHeader;
