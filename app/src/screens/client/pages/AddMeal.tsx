import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import AddMealPopup from '../components/AddMealPopup';

const categories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const bestMatches = [
  { title: 'Chicken Breast, grill', kcal: 200 },
  { title: 'Chicken Breast, cooked, with skin', kcal: 200 },
];

const moreResults = Array(4).fill({ title: 'Chicken Breast', kcal: 200 });

export default function AddMealScreen({ navigation }: any) {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedFood, setSelectedFood] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState<string>('');
  const { name } : any = useRoute().params;
  
  const onAdd = (quantity: string) => {
    setSelectedQuantity(quantity);
  };


  return (
    <View className="flex-1 bg-black">
      <View className="rounded-b-3xl bg-header_bg p-4 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <Text className="text-white text-3xl font-bold mb-4">Add Meal</Text>

        <View className="flex-row items-center bg-[#111214] rounded-xl px-4 py-3 mb-4">
          <TextInput
            placeholder="Chicken"
            placeholderTextColor="#999"
            className="flex-1 text-white text-lg"
          />
          <Ionicons name="search" size={24} color="white" />
        </View>

        <View className="flex-row justify-between mb-4">
          {categories.map((cat, index) => (
            <TouchableOpacity
              key={index}
              className={`px-4 py-2 rounded-xl ${
                cat === name ? 'bg-red-500' : 'bg-[#3a3a40]'
              }`}
            >
              <Text
                className={`text-white text-base font-medium ${
                  cat === 'Lunch' ? 'text-white' : 'text-gray-300'
                }`}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-2">
        <Text className="text-white text-xl font-semibold mb-2">Best Matches</Text>
        {bestMatches.map((item, index) => (
          <View
            key={index}
            className="flex-row justify-between items-center bg-[#2f2f35] rounded-xl px-4 py-4 mb-3"
          >
            <View>
              <Text className="text-white text-xl font-semibold">{item.title}</Text>
              <Text className="text-gray-400 text-lg italic">100g  {item.kcal}kcal</Text>
            </View>
            <TouchableOpacity className="w-10 h-10 rounded-xl bg-[#1f1f23] justify-center items-center"
            onPress={() => {
                setIsModalVisible(true);
                setSelectedFood(item.title);
              }}>
              <Text className="text-white text-2xl">+</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text className="text-white text-xl font-semibold mb-2">More Results</Text>
        {moreResults.map((item, index) => (
          <View
            key={index}
            className="flex-row justify-between items-center bg-[#2f2f35] rounded-xl px-4 py-4 mb-3"
          >
            <View>
              <Text className="text-white text-xl font-semibold">{item.title}</Text>
              <Text className="text-gray-400 text-lg italic">100g  {item.kcal}kcal</Text>
            </View>
            <TouchableOpacity className="w-10 h-10 rounded-xl bg-[#1f1f23] justify-center items-center"
            onPress={() => setIsModalVisible(true)}>
              <Text className="text-white text-2xl">+</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
      {isModalVisible && <AddMealPopup onClose={() => setIsModalVisible(false)} onAdd={onAdd} />}
    </View>
  );
}
