// App.js
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import DietMacroProgress from '../components/DietMacroProgress';
import { useState } from 'react';
import AddExtraMeal from '../components/AddExtraMeal';
import DailyDietProgress from '../components/DailyDietProgress';

export default function DietPlan({ navigation }: any) {
  const [food, setFood] = useState([
    {
      name: 'Breakfast',
      items: [
        { name: 'Chicken Brest', quantity: 100, measurement: 'g', calories: 100 },
        { name: 'Eggs', quantity: 2, measurement: 'unit', calories: 100 },
      ],
    },

    {
      name: 'Lunch',
      items: [
        { name: 'Chicken Brest', quantity: 100, measurement: 'g', calories: 100 },
        { name: 'Eggs', quantity: 2, measurement: 'unit', calories: 100 },
      ],
    },
    {
      name: 'Dinner',
      items: [],
    },
  ]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const addExtraMeal = (name: string) => {
    setFood((prevFood) => [
      ...prevFood,
      {
        name: name,
        items: [],
      },
    ]);
    setIsModalVisible(false);
  };
  return (
    <ScrollView className="flex-1 bg-black">
      <View className="mb-4 flex-1 rounded-b-3xl bg-header_bg px-4 py-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>

        <Text className="mb-4 text-4xl font-bold text-white">Diet</Text>
      </View>
      <View className="mb-4 px-4">
        <TouchableOpacity className="bg-gray-90 mb-6 flex-row items-center justify-between rounded-xl p-4 py-5">
          <Text className="text-base text-xl font-bold text-white">View Diet Plan</Text>
          <FontAwesome name="angle-right" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mb-2 text-xl font-bold text-white">Calories & Macros</Text>

        <View className="bg-gray-90 rounded-2xl p-4">
          <DailyDietProgress />
          <DietMacroProgress />
        </View>

        <Text className="mb-2 mt-6 text-xl font-bold text-white">Add Food</Text>

        <View className="mb-2 flex-1 gap-2">
        {food.map((meal) => (
            <View key={meal.name} className="bg-gray-90 flex-1 gap-4 rounded-3xl p-4">
          <TouchableOpacity className="mb-2 flex-row items-center justify-between py-4"
                onPress={() => navigation.navigate('AddMeal', { name: meal.name })}>
            <Text className="font-bold text-xl text-white">Add {meal.name}</Text>
                <FontAwesome
                  name="plus"
                  size={20}
                  color="white"
                  className="bg-gray-80 rounded-lg p-1.5"
                />
          </TouchableOpacity>

          {meal.items.length > 0 ? (
            meal.items.map((item, index) => (
                  <View
                    key={index}
                    className="flex-row items-center justify-between border-t border-gray-700 p-2">
                    <Text className="text-lg text-white">
                  {item.name}{'\n'}
                  {item.quantity} 
                  {item.measurement}
                </Text>
                <Text className="text-sm font-bold text-gray-300">{item.calories}kcal</Text>
              </View>
            ))
          ) : (
            <Text className="text-gray-400 text-sm">No items added yet</Text>
          )}
        </View>
      ))}
        </View>

        <TouchableOpacity className="mb-12 items-center rounded-xl border border-white py-4"
          onPress={() => setIsModalVisible(true)}
        >
          <Text className="font-semibold text-white">Add Extra Meal +</Text>
        </TouchableOpacity>
      </View>
      { isModalVisible && <AddExtraMeal
      onClose={() => setIsModalVisible(false)}
        onAdd={addExtraMeal}
      />}
    </ScrollView>
  );
}
