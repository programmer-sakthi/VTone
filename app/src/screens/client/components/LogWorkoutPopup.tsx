import { useState } from 'react';
import { Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface WorkoutUnit {
  reps?: number;
  time?: number;
  weight?: number;
}

interface LogWorkoutPopupProps {
  onClose: () => void;
  onAdd: (data: WorkoutUnit) => void;
  availableUnits: WorkoutUnit;
  isFinalSet?: boolean;
  totalSets?: number;
  workoutName?: string;
}

const LogWorkoutPopup = ({
  onClose,
  onAdd,
  availableUnits,
  isFinalSet = false,
  totalSets = 0,
  workoutName = 'Workout',
}: LogWorkoutPopupProps) => {
  const [units, setUnits] = useState<WorkoutUnit>({});

  const handleSave = () => {
    // Only include units that are available and have values
    const validUnits: WorkoutUnit = {};
    if (availableUnits.reps !== undefined && units.reps) {
      validUnits.reps = Number(units.reps);
    }
    if (availableUnits.time !== undefined && units.time) {
      validUnits.time = Number(units.time);
    }
    if (availableUnits.weight !== undefined && units.weight) {
      validUnits.weight = Number(units.weight);
    }

    if (Object.keys(validUnits).length > 0) {
      onAdd(validUnits);
      setUnits({});
    }
  };

  return (
    <Pressable
      className="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8">
        <Text className="text-2xl font-semibold text-white">Log Your Progress</Text>
        {isFinalSet ? (
          <Text className="mt-1 text-lg text-gray-300">
            Complete {workoutName} - All {totalSets} sets will be logged
          </Text>
        ) : (
          <Text className="mt-1 text-lg text-gray-300">
            Track your performance for this exercise
          </Text>
        )}

        <View className="my-6 h-px bg-gray-600" />

        {availableUnits.weight !== undefined && (
          <>
            <Text className="mb-2 text-lg font-semibold text-white">Weight (kg)</Text>
            <TextInput
              className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
              placeholder="25"
              placeholderTextColor="#9CA3AF"
              value={units.weight?.toString() || ''}
              onChangeText={(value) =>
                setUnits({ ...units, weight: value ? Number(value) : undefined })
              }
              keyboardType="numeric"
            />
          </>
        )}

        {availableUnits.reps !== undefined && (
          <>
            <Text className="mb-2 mt-4 text-lg font-semibold text-white">Reps</Text>
            <TextInput
              className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
              placeholder="14"
              placeholderTextColor="#9CA3AF"
              value={units.reps?.toString() || ''}
              onChangeText={(value) =>
                setUnits({ ...units, reps: value ? Number(value) : undefined })
              }
              keyboardType="numeric"
            />
          </>
        )}

        {availableUnits.time !== undefined && (
          <>
            <Text className="mb-2 mt-4 text-lg font-semibold text-white">Time (seconds)</Text>
            <TextInput
              className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
              placeholder="30"
              placeholderTextColor="#9CA3AF"
              value={units.time?.toString() || ''}
              onChangeText={(value) =>
                setUnits({ ...units, time: value ? Number(value) : undefined })
              }
              keyboardType="numeric"
            />
          </>
        )}

        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}>
          <Text className="text-base text-xl font-semibold text-white">
            {isFinalSet ? 'Complete Workout' : 'Save Progress'}
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default LogWorkoutPopup;
