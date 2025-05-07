import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Pressable } from 'react-native';

const AddMealPopup = ({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (quantity: string) => void;
}) => {
  const [quantity, setQuantity] = useState('');

  const handleSave = () => {
    if (quantity.trim() !== '') {
      onAdd(quantity);
    }
    onClose();
  };

  return (
    <Pressable
      className="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8">
        <Text className="text-2xl font-semibold text-white">Add Meal</Text>
        <Text className="mt-1 text-lg text-gray-300">Eat healthy and stay fit!</Text>

        <View className="my-6 h-px bg-gray-600" />

        <Text className="mb-2 text-lg font-semibold text-white">
          Enter the Quantity of the meal
        </Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder="100 g"
          placeholderTextColor="#9CA3AF"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
        />
        <View className="mt-4 flex-row justify-between">
          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-red-500">
            <Text className="text-2xl font-bold text-white">100</Text>
            <Text className="text-sm text-white">Cal</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-yellow-400">
            <Text className="text-2xl font-bold text-white">50g</Text>
            <Text className="text-sm text-white">Carbs</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-blue-500">
            <Text className="text-2xl font-bold text-white">20g</Text>
            <Text className="text-sm text-white">Fat</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-green-500">
            <Text className="text-2xl font-bold text-white">30g</Text>
            <Text className="text-sm text-white">Protein</Text>
          </View>
        </View>

        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}>
          <Text className="text-base text-xl font-semibold text-white">
            Save Meal
          </Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AddMealPopup;
