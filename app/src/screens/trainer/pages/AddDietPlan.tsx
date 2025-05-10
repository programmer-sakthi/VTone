import React from 'react';
import { View, Text, TextInput, TouchableOpacity, Image } from 'react-native';
import { FileInput, FileSearch, ImageUp } from 'lucide-react-native';

const AddDietPlan = () => {
  return (
    <View className="flex-1 bg-black px-4 pt-4">
      <Text className="mb-1 text-xl font-semibold text-white">Enter Plan Name</Text>
      <TextInput
        placeholder="Diet Plan - Client Name"
        placeholderTextColor="#A1A1AA"
        className="mb-6 h-16 rounded-3xl bg-gray-80 px-4 py-3 text-xl font-semibold text-white"
      />

      <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
      <TouchableOpacity className="mb-6 h-80 items-center justify-center rounded-xl bg-gray-80">
        <ImageUp size={96} color="#A1A1AA" />
        <Text className="mt-2 text-[#A1A1AA]">Browse Image</Text>
      </TouchableOpacity>

      <Text className="mb-1 text-xl font-semibold text-white">Upload Diet File</Text>
      <TouchableOpacity className="flex-row items-center rounded-xl bg-gray-80 px-4 py-3">
        <FileSearch size={24} color="#A1A1AA" />
        <Text className="rounded-3xl bg-gray-80 px-4 py-3 text-xl font-semibold text-gray-400">
          Browse File
        </Text>
      </TouchableOpacity>
      <Text className="ml-1 mt-1 text-xs text-[#71717A]">Supported formats: JPEG, PNG, PDF</Text>

      <TouchableOpacity className="mt-10 h-14 items-center rounded-xl bg-red-500 py-4">
        <Text className="text-base text-xl font-bold text-white">Save Plan</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddDietPlan;
