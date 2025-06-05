import { useState } from 'react';
import { Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface WorkoutUnit {
  [key: string]: number;
}

interface LogWorkoutPopupProps {
  visible: boolean;
  onClose: () => void;
  onLog: (data: { weight: string; reps: string }) => void;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  assignedUnits: WorkoutUnit;
}

const LogWorkoutPopup = ({
  visible,
  onClose,
  onLog,
  exerciseType,
  assignedUnits,
}: LogWorkoutPopupProps) => {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const handleSave = () => {
    if (exerciseType === 'reps' && reps.trim()) {
      onLog({ weight: '', reps: reps.trim() });
    } else if (exerciseType === 'repsAndWeight' && weight.trim() && reps.trim()) {
      onLog({ weight: weight.trim(), reps: reps.trim() });
    } else if (exerciseType === 'time' && reps.trim()) {
      onLog({ weight: '', reps: reps.trim() });
    }
    setWeight('');
    setReps('');
  };

  if (!visible) return null;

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

        {exerciseType === 'repsAndWeight' && (
          <>
            <Text className="mb-2 text-lg font-semibold text-white">
              Enter max weight lifted today
            </Text>
            <TextInput
              className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
              placeholder={`${assignedUnits.weight || 0} kg`}
              placeholderTextColor="#9CA3AF"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
            />
          </>
        )}

        <Text className="mb-2 mt-4 text-lg font-semibold text-white">
          {exerciseType === 'time' ? 'Enter time in minutes' : 'Enter number of reps'}
        </Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder={
            exerciseType === 'time'
              ? `${assignedUnits.time || 0} minutes`
              : `${assignedUnits.reps || 0} reps`
          }
          placeholderTextColor="#9CA3AF"
          value={reps}
          onChangeText={setReps}
          keyboardType="numeric"
        />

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
