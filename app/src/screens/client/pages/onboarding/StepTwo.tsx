import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FormData } from '~/types/Notification';

export default function StepTwo({
  formData,
  setFormData,
}: {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}) {
  const [goalMenuVisible, setGoalMenuVisible] = React.useState(false);
  const navigation = useNavigation();

  const weightChange = useMemo(() => {
    if (!formData.weight || !formData.targetWeight || !formData.timeframe) {
      return null;
    }
    const currentWeight = parseFloat(formData.weight);
    const targetWeight = parseFloat(formData.targetWeight);
    const weeks = parseFloat(formData.timeframe);

    if (isNaN(currentWeight) || isNaN(targetWeight) || isNaN(weeks) || weeks === 0) {
      return null;
    }

    const totalChange = targetWeight - currentWeight;
    const weeklyChange = totalChange / weeks;

    return {
      total: totalChange.toFixed(1),
      weekly: weeklyChange.toFixed(1),
      isLoss: totalChange < 0,
    };
  }, [formData.weight, formData.targetWeight, formData.timeframe]);

  const handleNext = () => {
    if (!formData.targetWeight || !formData.timeframe) {
      alert('Please fill in all fields');
      return;
    }
    navigation.navigate('StepThree');
  };

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <View className="mx-20 mb-10 flex-row items-center">
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          1
        </Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full bg-red-500 px-4 py-2 text-base font-bold text-white">2</Text>
        <View className="mx-2 h-px flex-1 bg-white" />
        <Text className="rounded-full border border-white px-4 py-2 text-base font-bold text-white">
          3
        </Text>
      </View>

      <Text className="mb-2 text-xl font-bold text-white">Target Weight (kg)</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.targetWeight}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, targetWeight: text }))}
        placeholder="65"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      <Text className="mb-2 text-xl font-bold text-white">Timeframe (weeks)</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.timeframe}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, timeframe: text }))}
        placeholder="12"
        placeholderTextColor="#888"
        className="mb-6 rounded-2xl bg-gray-80 p-5 text-xl font-bold text-white"
      />

      {weightChange && (
        <View className="mb-6 rounded-2xl bg-zinc-800 p-4">
          <Text className="mb-2 text-lg text-white">
            {weightChange.isLoss ? 'Weight to lose' : 'Weight to gain'}:{' '}
            {Math.abs(parseFloat(weightChange.total))} kg
          </Text>
          <Text className="text-lg text-white">
            Weekly {weightChange.isLoss ? 'loss' : 'gain'}:{' '}
            {Math.abs(parseFloat(weightChange.weekly))} kg/week
          </Text>
        </View>
      )}

      <TouchableOpacity
        className="absolute bottom-8 left-5 right-5 items-center rounded-2xl bg-red-500 py-4"
        onPress={handleNext}>
        <Text className="text-base font-bold text-white">Next</Text>
      </TouchableOpacity>
    </View>
  );
}
