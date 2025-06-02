import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import React, { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const sampleRecipes = [
  { name: 'Post workout', quantity: '100g', calories: '200kcal' },
  { name: 'Banana oats', quantity: '100g', calories: '200kcal' },
  { name: 'mommyy', quantity: '100g', calories: '200kcal' },
  { name: 'Chicken Breast', quantity: '100g', calories: '200kcal' },
];

const MyRecipies = ({searchQuery , navigation} : any) => {
  const [recipeName, setRecipeName] = useState('');
  const [list , setList] = useState<any[]>([]);
    useEffect(() => {
        setList(sampleRecipes.filter(item =>
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
        ));
    }, [searchQuery]);
  const handleAddFood = () => {
    // Handle food creation here
    if (recipeName.trim()) {
      console.log('Add recipe:', recipeName);
      setRecipeName('');
    }
  };

  return (
    <View className="flex-1 bg-black px-4 pt-2">
      <View className="rounded-3xl bg-[#1f1f23] p-4 mb-6">
        <Text className="text-white font-bold text-lg mb-2">Create a recipe</Text>
        <TextInput
          className="rounded-2xl bg-[#111114] px-4 py-4 text-white text-xl font-bold text-base mb-4"
          placeholder="Recipe Name"
          placeholderTextColor="#888"
          value={recipeName}
          onChangeText={setRecipeName}
        />
        <TouchableOpacity
          className="rounded-xl bg-red-500 py-3 items-center"
          onPress={handleAddFood}
        >
          <Text className="text-white font-bold text-lg">Add Food</Text>
        </TouchableOpacity>
      </View>

      {/* My Recipes List */}
      <Text className="text-white font-bold text-lg mb-4">My recipes</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {sampleRecipes.map((item, index) => (
          <View
            key={index}
            className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-6"
          >
            <View>
              <Text className="text-white font-semibold text-xl text-base">{item.name}</Text>
              <Text className="text-gray-300 text-lg">{item.quantity}   {item.calories}</Text>
            </View>
            <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]">
              <Text className="text-white text-2xl">+</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

export default MyRecipies;
