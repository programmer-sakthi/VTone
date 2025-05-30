import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

interface FormData {
  gender: string;
  weight: string;
  height: string;
  targetWeight: string;
  timeframe: string;
  dailyCalories: string;
  macros: {
    protein: string;
    carbs: string;
    fat: string;
  };
}

export default function StepOne({
  formData,
  setFormData,
}: {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}) {
  const navigation = useNavigation();

  const handleNext = () => {
    if (!formData.gender || !formData.weight || !formData.height) {
      alert('Please fill in all fields');
      return;
    }
    navigation.navigate('StepTwo');
  };

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <View className="mx-20 mb-10 flex-row items-center">
        <Text className="rounded-full bg-red-500 px-4 py-2 text-base font-bold text-white">1</Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          2
        </Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          3
        </Text>
      </View>

      <Text className="mb-2 text-2xl font-bold text-white">I am</Text>
      <View className="mb-6 flex-row gap-4">
        {['Male', 'Female'].map((option) => (
          <TouchableOpacity
            key={option}
            className={`flex-1 rounded-2xl px-5 py-4 ${
              formData.gender === option ? 'bg-red-500' : 'bg-zinc-800'
            }`}
            onPress={() => setFormData((prev) => ({ ...prev, gender: option }))}>
            <Text className="text-2xl font-bold font-medium text-white">{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text className="mb-2 text-lg text-white">Current Weight (kg)</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.weight}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, weight: text }))}
        placeholder="70"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-3 py-5 text-xl text-white"
      />

      <Text className="mb-2 text-lg text-white">Height (cm)</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.height}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, height: text }))}
        placeholder="170"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-3 py-5 text-xl text-white"
      />

      <TouchableOpacity
        className="absolute bottom-8 left-5 right-5 items-center rounded-2xl bg-red-500 py-4"
        onPress={handleNext}>
        <Text className="text-base font-bold text-white">Next</Text>
      </TouchableOpacity>
    </View>
  );
}
