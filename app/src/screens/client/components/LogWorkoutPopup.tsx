import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Pressable } from 'react-native';

const LogWorkoutPopup = ({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (data: { weight: string; reps: string }) => void;
}) => {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');

  const handleSave = () => {
    if (weight.trim() && reps.trim()) {
      onAdd({ weight: weight.trim(), reps: reps.trim() });
      setWeight('');
      setReps('');
    }
  };

  return (
    <Pressable
      className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8">
        <Text className="text-white text-2xl font-semibold">Log Your Workout</Text>
        <Text className="text-gray-300 text-lg mt-1">
          Track your progress and keep pushing your limits
        </Text>

        <View className="h-px bg-gray-600 my-6" />

        <Text className="text-white font-semibold text-lg mb-2">Enter max weight lifted today</Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder="25 kg"
          placeholderTextColor="#9CA3AF"
          value={weight}
          onChangeText={setWeight}
          keyboardType="numeric"
        />

        <Text className="text-white font-semibold text-lg mb-2 mt-4">Enter number of reps</Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder="14"
          placeholderTextColor="#9CA3AF"
          value={reps}
          onChangeText={setReps}
          keyboardType="numeric"
        />

        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}
        >
          <Text className="text-white font-semibold text-base text-xl">
            Save and go to next workout
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default LogWorkoutPopup;
