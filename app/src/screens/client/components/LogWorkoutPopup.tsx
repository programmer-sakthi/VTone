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
}

const LogWorkoutPopup = ({ onClose, onAdd, availableUnits }: LogWorkoutPopupProps) => {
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
        <Text className="text-2xl font-semibold text-white">Log Your Workout</Text>
        <Text className="mt-1 text-lg text-gray-300">
          Track your progress and keep pushing your limits
        </Text>

        <View className="my-6 h-px bg-gray-600" />

        {availableUnits.weight !== undefined && (
          <>
            <Text className="mb-2 text-lg font-semibold text-white">
              Enter max weight lifted today
            </Text>
            <TextInput
              className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
              placeholder="25 kg"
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
            <Text className="mb-2 mt-4 text-lg font-semibold text-white">Enter number of reps</Text>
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
            <Text className="mb-2 mt-4 text-lg font-semibold text-white">
              Enter time in seconds
            </Text>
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
            Save and go to next workout
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default LogWorkoutPopup;
