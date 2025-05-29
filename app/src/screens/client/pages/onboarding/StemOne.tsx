import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FormData } from '~/types/Notification';

export default function StepOne({
  formData,
  setFormData,
}: {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}) {
  const navigation = useNavigation();

  return (
    <View className="flex-1 bg-black px-5 pt-10">

      <View className="flex-row items-center mb-10 mx-20">
        <Text className="bg-red-500 text-white rounded-full px-4 py-2 text-base font-bold">1</Text>
        <View className="flex-1 h-px bg-white mx-2" />
        <Text className="border border-white text-white rounded-full px-4 py-2 text-base font-bold">2</Text>
      </View>

      <Text className="text-white text-2xl font-bold mb-2">I am</Text>
      <View className="flex-row gap-4 mb-6">
        {['Male', 'Female'].map((option) => (
          <TouchableOpacity
            key={option}
            className={`flex-1 py-4 px-5 rounded-2xl ${
              formData.gender === option ? 'bg-red-500' : 'bg-zinc-800'
            }`}
            onPress={() => setFormData((prev) => ({ ...prev, gender: option }))}
          >
            <Text className="text-white text-2xl font-bold font-medium">{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text className="text-white text-lg mb-2">Age</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.age}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, age: text }))}
        placeholder="18"
        placeholderTextColor="#888"
        className="bg-gray-80 text-white p-3 py-5 text-xl rounded-2xl mb-6"
      />

      <TouchableOpacity
        className="bg-red-500 py-4 rounded-2xl absolute bottom-8 left-5 right-5 items-center"
        onPress={() => navigation.navigate('StepTwo')}
      >
        <Text className="text-white font-bold text-base">Next</Text>
      </TouchableOpacity>
    </View>
  );
}
