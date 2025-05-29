import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Menu } from 'react-native-paper';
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
  const handleSubmit = () => {
    console.log('Submitted:', formData);
    navigation.navigate('ClientHome'); // Navigate to the home screen after submission
  };

  return (
    <View className="flex-1 bg-black px-5 pt-10">
      <View className="flex-row items-center mb-10 mx-20">
        <Text className="border border-white text-white rounded-full px-4 py-2 text-base font-bold">1</Text>
        <View className="flex-1 h-px bg-white mx-2" />
        <Text className="bg-red-500 text-white rounded-full px-4 py-2 text-base font-bold">2</Text>
      </View>

      <Text className="text-white text-xl font-bold mb-2">My Goal</Text>
      <Menu
        visible={goalMenuVisible}
        onDismiss={() => setGoalMenuVisible(false)}
        anchor={
          <TouchableOpacity
            className="bg-gray-80 p-5 rounded-2xl mb-6"
            onPress={() => setGoalMenuVisible(true)}
          >
            <Text className="text-white font-bold text-xl">
              {formData.goal || 'Loose weight'}
            </Text>
          </TouchableOpacity>
        }
      >
        {['Loose weight', 'Build muscle', 'Stay fit'].map((goal) => (
          <Menu.Item
            key={goal}
            onPress={() => {
              setFormData((prev) => ({ ...prev, goal }));
              setGoalMenuVisible(false);
            }}
            title={goal}
          />
        ))}
      </Menu>

      <Text className="text-white text-xl font-bold mb-2">Current weight</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.weight}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, weight: text }))}
        placeholder="18"
        placeholderTextColor="#888"
        className="bg-gray-80 p-5 rounded-2xl mb-6 text-white font-bold text-xl"
      />

      <Text className="text-white text-xl font-bold mb-2">Height</Text>
      <TextInput
        keyboardType="numeric"
        value={formData.height}
        onChangeText={(text) => setFormData((prev) => ({ ...prev, height: text }))}
        placeholder="18"
        placeholderTextColor="#888"
        className="bg-gray-80 p-5 rounded-2xl mb-6 text-white font-bold text-xl"
      />

      <TouchableOpacity
        className="bg-red-500 py-4 rounded-2xl absolute bottom-8 left-5 right-5 items-center"
        onPress={handleSubmit}
      >
        <Text className="text-white font-bold text-base">
          Start your fitness journey !
        </Text>
      </TouchableOpacity>
    </View>
  );
}
