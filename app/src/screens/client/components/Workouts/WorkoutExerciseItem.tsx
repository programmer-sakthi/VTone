import { Ionicons } from '@expo/vector-icons';
import { Image, Text, TouchableOpacity, View } from 'react-native';

interface WorkoutExerciseItemProps {
  workoutName: string;
  sets: any[];
  isSelected: boolean;
  onPress: () => void;
  imageUrl?: string;
}

const WorkoutExerciseItem = ({
  workoutName,
  sets,
  isSelected,
  onPress,
  imageUrl,
}: WorkoutExerciseItemProps) => {
  return (
    <TouchableOpacity
      className={`mb-4 overflow-hidden rounded-2xl bg-[#1C1D21] ${isSelected ? 'border-2 border-red-500' : ''}`}
      onPress={onPress}>
      <View className="flex-row items-center p-4">
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} className="h-16 w-16 rounded-xl" resizeMode="cover" />
        ) : (
          <View className="h-16 w-16 items-center justify-center rounded-xl bg-gray-700">
            <Ionicons name="barbell-outline" size={24} color="white" />
          </View>
        )}
        <View className="ml-4 flex-1">
          <Text className="text-lg font-semibold text-white">{workoutName}</Text>
          <Text className="text-sm text-gray-400">
            {sets.length} {sets.length === 1 ? 'set' : 'sets'}
          </Text>
        </View>
        <Ionicons name={isSelected ? 'chevron-up' : 'chevron-down'} size={24} color="white" />
      </View>
      {isSelected && (
        <View className="border-t border-gray-700 p-4">
          {sets.map((set, index) => (
            <View key={index} className="mb-2 flex-row items-center justify-between">
              <Text className="text-white">Set {index + 1}</Text>
              <Text className="text-white">
                {set.weight}kg × {set.reps} reps
              </Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default WorkoutExerciseItem;
