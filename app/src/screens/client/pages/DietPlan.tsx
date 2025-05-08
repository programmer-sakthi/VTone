// App.js
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { fetchClientDetails } from '~/api/client/fetchClientDetails';
import AddExtraMeal from '../components/AddExtraMeal';
import DailyDietProgress from '../components/DailyDietProgress';
import DietMacroProgress from '../components/DietMacroProgress';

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
  const [goals, setGoals] = useState({
    dailyCalories: 0,
    macros: {
      carbs: 0,
      fat: 0,
      protein: 0,
    },
  });
  const [hasGoals, setHasGoals] = useState(true);

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          const clientDetails = await fetchClientDetails(userId);
          if (clientDetails) {
            if (
              clientDetails.goals?.dailyCalories &&
              clientDetails.goals?.macros?.carbs &&
              clientDetails.goals?.macros?.fat &&
              clientDetails.goals?.macros?.protein
            ) {
              setGoals({
                dailyCalories: clientDetails.goals.dailyCalories,
                macros: clientDetails.goals.macros,
              });
              setHasGoals(true);
            } else {
              setHasGoals(false);
              Alert.alert(
                'Goals Not Set',
                'Please complete your profile and set your diet goals to track your progress.',
                [
                  {
                    text: 'Go to Profile',
                    onPress: () => navigation.navigate('ClientProfile'),
                  },
                  {
                    text: 'Later',
                    style: 'cancel',
                  },
                ]
              );
            }
          }
        }
      } catch (error) {
        console.error('Error fetching client goals:', error);
      }
    };

    fetchGoals();
  }, []);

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

  // Calculate total calories from food items
  const totalCalories = food.reduce((total, meal) => {
    return total + meal.items.reduce((mealTotal, item) => mealTotal + item.calories, 0);
  }, 0);

  if (!hasGoals) {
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
        <View className="flex-1 items-center justify-center px-4">
          <Text className="mb-4 text-center text-lg text-white">
            Please complete your profile and set your diet goals to track your progress.
          </Text>
          <TouchableOpacity
            className="rounded-xl bg-red-500 px-6 py-3"
            onPress={() => navigation.navigate('ClientProfile')}>
            <Text className="text-center text-lg font-bold text-white">Go to Profile</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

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
        <TouchableOpacity className="mb-6 flex-row items-center justify-between rounded-xl bg-gray-90 p-4 py-5">
          <Text className="text-base text-xl font-bold text-white">View Diet Plan</Text>
          <FontAwesome name="angle-right" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mb-2 text-xl font-bold text-white">Calories & Macros</Text>

        <View className="rounded-2xl bg-gray-90 p-4">
          <DailyDietProgress currentCalories={totalCalories} targetCalories={goals.dailyCalories} />
          <DietMacroProgress macros={goals.macros} />
        </View>

        <Text className="mb-2 mt-6 text-xl font-bold text-white">Add Food</Text>

        <View className="mb-2 flex-1 gap-2">
          {food.map((meal) => (
            <View key={meal.name} className="flex-1 gap-4 rounded-3xl bg-gray-90 p-4">
              <TouchableOpacity
                className="mb-2 flex-row items-center justify-between py-4"
                onPress={() => navigation.navigate('AddMeal', { name: meal.name })}>
                <Text className="text-xl font-bold text-white">Add {meal.name}</Text>
                <FontAwesome
                  name="plus"
                  size={20}
                  color="white"
                  className="rounded-lg bg-gray-80 p-1.5"
                />
              </TouchableOpacity>

              {meal.items.length > 0 ? (
                meal.items.map((item, index) => (
                  <View
                    key={index}
                    className="flex-row items-center justify-between border-t border-gray-700 p-2">
                    <Text className="text-lg text-white">
                      {item.name}
                      {'\n'}
                      {item.quantity}
                      {item.measurement}
                    </Text>
                    <Text className="text-sm font-bold text-gray-300">{item.calories}kcal</Text>
                  </View>
                ))
              ) : (
                <Text className="text-sm text-gray-400">No items added yet</Text>
              )}
            </View>
          ))}
        </View>

        <TouchableOpacity
          className="mb-12 items-center rounded-xl border border-white py-4"
          onPress={() => setIsModalVisible(true)}>
          <Text className="font-semibold text-white">Add Extra Meal +</Text>
        </TouchableOpacity>
      </View>
      {isModalVisible && (
        <AddExtraMeal onClose={() => setIsModalVisible(false)} onAdd={addExtraMeal} />
      )}
    </ScrollView>
  );
}
