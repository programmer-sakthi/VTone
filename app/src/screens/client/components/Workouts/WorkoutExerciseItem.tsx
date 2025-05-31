import { Image, Text, TouchableOpacity, View } from 'react-native';

interface WorkoutExerciseItemProps {
  workoutName: string;
  sets: any[];
  isSelected: boolean;
  onPress: () => void;
}

const WorkoutExerciseItem = ({
  workoutName,
  sets,
  isSelected,
  onPress,
}: WorkoutExerciseItemProps) => {
  return (
    <TouchableOpacity
      className="mb-4 flex-row items-center rounded-xl bg-[#24262B] p-3"
      onPress={onPress}>
      <Image
        source={{
          uri: 'https://www.gymshark.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F8urtyqugdt2l%2F7DjCv2aBaPIABZ9wosGvJk%2F0d693d9d04fae848feac8779289e2d3c%2Fmobile-leg-exercises.jpg&w=3840&q=85',
        }}
        className="h-28 w-28 rounded-lg"
      />
      <View className="ml-4">
        <Text className="text-2xl font-semibold text-white">{workoutName}</Text>
        <Text className="text-gray-300">{sets.length} sets</Text>
        <Text className="text-gray-300">10-15 reps each</Text>
      </View>
    </TouchableOpacity>
  );
};

export default WorkoutExerciseItem;
