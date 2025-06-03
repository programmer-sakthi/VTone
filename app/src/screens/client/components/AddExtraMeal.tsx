import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Pressable } from 'react-native';

const AddExtraMeal = ({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (name: string) => void;
}) => {
  const [mealName, setMealName] = useState('');

  const handleSave = () => {
    if (mealName.trim()) {
      onAdd(mealName.trim());
      setMealName('');
    }
  };

  return (
    <Pressable className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black/50 px-6"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8 mt-[300px]">
        <Text className="text-white text-2xl font-semibold">Add Extra Meal</Text>
        <Text className="text-gray-300 text-lg mt-1">
          Not enough meal, just create more
        </Text>

        <View className="h-px bg-gray-600 my-6" />

        <Text className="text-white font-semibold text-lg mb-2">Enter meal name</Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder="eg: Snacks"
          placeholderTextColor="#9CA3AF"
          value={mealName}
          onChangeText={setMealName}
        />

        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}
        >
          <Text className="text-white font-semibold text-base text-xl">Save Meal</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AddExtraMeal;
