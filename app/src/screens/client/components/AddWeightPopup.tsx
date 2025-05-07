import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Pressable } from 'react-native';

const AddWeightPopup = ({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (weight: number) => void;
}) => {
  const [weight, setWeight] = useState<number | null>(null);

  const handleSave = () => {
    if(weight !== null)
      onAdd(weight);
    onClose();
  };

  return (
    <Pressable
      className="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8">
        <Text className="text-2xl font-semibold text-white">What's your weight today?</Text>
        <Text className="mt-1 text-lg text-gray-300">Keep track of your weight to see results fast.</Text>

        <View className="my-6 h-px bg-gray-600" />

        <Text className="mb-2 text-lg font-semibold text-white">
          Enter the weight of the meal
        </Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder="eg: 75 or 75.6"
          placeholderTextColor="#9CA3AF"
          value={weight !== null ? weight.toString() : ''}
          onChangeText={(text) => setWeight(text ? parseFloat(text) : null)}
          keyboardType="numeric"
        />
        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}>
          <Text className="text-base text-xl font-semibold text-white">
            Save
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AddWeightPopup;
