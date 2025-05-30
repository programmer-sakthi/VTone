import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { completeOnboarding } from '~/api/client/completeOnboarding';

type RootStackParamList = {
  ClientHome: undefined;
  StepTwo: undefined;
  StepThree: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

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

export default function StepThree({
  formData,
  setFormData,
}: {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}) {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (
      !formData.dailyCalories ||
      !formData.macros.protein ||
      !formData.macros.carbs ||
      !formData.macros.fat
    ) {
      alert('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not found');
      }

      await completeOnboarding(userId, {
        gender: formData.gender,
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        goals: {
          targetWeight: parseFloat(formData.targetWeight),
          dailyCalories: parseFloat(formData.dailyCalories),
          timeframe: {
            weeks: parseInt(formData.timeframe),
          },
          macros: {
            protein: parseFloat(formData.macros.protein),
            carbs: parseFloat(formData.macros.carbs),
            fat: parseFloat(formData.macros.fat),
          },
        },
      });

      navigation.navigate('ClientHome');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      alert('Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <View className="mx-20 mb-10 flex-row items-center">
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          1
        </Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          2
        </Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full bg-red-500 px-4 py-2 text-base font-bold text-white">3</Text>
      </View>

      <Text className="mb-2 text-xl font-bold text-white">Daily Calories</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.dailyCalories}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, dailyCalories: text }))}
        placeholder="2000"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      <Text className="mb-2 text-xl font-bold text-white">Macronutrients (grams)</Text>

      <Text className="mb-2 text-lg text-white">Protein</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.macros.protein}
        onChangeText={(text) =>
          setFormData((prev) => ({
            ...prev,
            macros: { ...prev.macros, protein: text },
          }))
        }
        placeholder="150"
        placeholderTextColor="#888"
        className="mb-4 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      <Text className="mb-2 text-lg text-white">Carbohydrates</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.macros.carbs}
        onChangeText={(text) =>
          setFormData((prev) => ({
            ...prev,
            macros: { ...prev.macros, carbs: text },
          }))
        }
        placeholder="250"
        placeholderTextColor="#888"
        className="mb-4 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      <Text className="mb-2 text-lg text-white">Fat</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.macros.fat}
        onChangeText={(text) =>
          setFormData((prev) => ({
            ...prev,
            macros: { ...prev.macros, fat: text },
          }))
        }
        placeholder="70"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      <TouchableOpacity
        className="absolute bottom-8 left-5 right-5 items-center rounded-2xl bg-red-500 py-4"
        onPress={handleSubmit}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-base font-bold text-white">Start your fitness journey!</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
