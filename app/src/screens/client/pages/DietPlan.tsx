// App.js
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CalendarDays } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchClientDetails } from '~/api/client/fetchClientDetails';
import { deleteMealItem, getMeals } from '~/api/client/meals';
import { formatDate } from '~/utils/formatDate';
import AddExtraMeal from '../components/AddExtraMeal';
import DailyDietProgress from '../components/DailyDietProgress';
import { ViewDietPlan } from '../components/ViewDietPlan';

interface MealItem {
  food_name: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  food_description?: string;
  food_id?: string;
  food_type?: string;
  food_url?: string;
}

interface MealData {
  [key: string]: MealItem[];
}

interface Totals {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

export default function DietPlan({ navigation, route }: any) {
  const [meals, setMeals] = useState<MealData>({});
  const [date, setDate] = useState<Date>(new Date());
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [deletingItems, setDeletingItems] = useState<Set<string>>(new Set()); // Track deleting items
  const [userId, setUserId] = useState<string>('');
  const [goals, setGoals] = useState({
    dailyCalories: 0,
    macros: {
      carbs: 0,
      fat: 0,
      protein: 0,
    },
  });
  const [hasGoals, setHasGoals] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [totals, setTotals] = useState<Totals>({
    calories: 0,
    carbs: 0,
    protein: 0,
    fat: 0,
  });

  // Update meals and date when returning from AddMeal screen
  useEffect(() => {
    if (route.params?.updatedMeals) {
      // Ensure default meals are always present
      const updatedMeals = {
        Breakfast: route.params.updatedMeals.Breakfast || [],
        Lunch: route.params.updatedMeals.Lunch || [],
        Dinner: route.params.updatedMeals.Dinner || [],
        ...route.params.updatedMeals,
      };
      setMeals(updatedMeals);
      if (route.params?.selectedDate) {
        setDate(new Date(route.params.selectedDate));
      }
      // Clear the params to prevent unnecessary updates
      navigation.setParams({ updatedMeals: undefined, selectedDate: undefined });
    }
  }, [route.params?.updatedMeals, route.params?.selectedDate]);

  const handleDateChange = async (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);

    // Fetch meals for the newly selected date
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const selectedDateStr = currentDate.toISOString().split('T')[0];
      const mealsData = await getMeals(userId, selectedDateStr);
      if (mealsData) {
        // Ensure default meals are always present
        const updatedMeals = {
          Breakfast: mealsData.Breakfast || [],
          Lunch: mealsData.Lunch || [],
          Dinner: mealsData.Dinner || [],
          ...mealsData,
        };
        setMeals(updatedMeals);
      } else {
        // Initialize with default meals if no data exists
        setMeals({
          Breakfast: [],
          Lunch: [],
          Dinner: [],
        });
      }
    } catch (error) {
      console.error('Error fetching meals for selected date:', error);
    }
  };

  const fetchData = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      if (!storedUserId) return;
      setUserId(storedUserId);

      // Fetch client goals
      const clientDetails = await fetchClientDetails(storedUserId);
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

      // Fetch meals for selected date
      const selectedDate = date.toISOString().split('T')[0];
      const mealsData = await getMeals(storedUserId, selectedDate);
      if (mealsData) {
        // Ensure default meals are always present
        const updatedMeals = {
          Breakfast: mealsData.Breakfast || [],
          Lunch: mealsData.Lunch || [],
          Dinner: mealsData.Dinner || [],
          ...mealsData,
        };
        setMeals(updatedMeals);
      } else {
        // Initialize with default meals if no data exists
        setMeals({
          Breakfast: [],
          Lunch: [],
          Dinner: [],
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addExtraMeal = (name: string) => {
    setMeals((prevMeals) => ({
      ...prevMeals,
      [name]: [],
    }));
    setIsModalVisible(false);
  };

  // Calculate totals whenever meals change
  useEffect(() => {
    const calculateTotals = () => {
      const newTotals = Object.values(meals).reduce(
        (totals, mealItems) => {
          const mealTotals = mealItems.reduce(
            (mealTotal, item) => ({
              calories: mealTotal.calories + (item.calories || 0),
              carbs: mealTotal.carbs + (item.carbs || 0),
              protein: mealTotal.protein + (item.protein || 0),
              fat: mealTotal.fat + (item.fat || 0),
            }),
            { calories: 0, carbs: 0, protein: 0, fat: 0 }
          );

          return {
            calories: totals.calories + mealTotals.calories,
            carbs: totals.carbs + mealTotals.carbs,
            protein: totals.protein + mealTotals.protein,
            fat: totals.fat + mealTotals.fat,
          };
        },
        { calories: 0, carbs: 0, protein: 0, fat: 0 }
      );

      setTotals(newTotals);
    };

    calculateTotals();
  }, [meals]);

  // Remove the useFocusEffect since we're handling date changes in handleDateChange
  useEffect(() => {
    fetchData();
  }, []); // Only fetch on initial load

  const handleDeleteItem = async (mealType: string, itemIndex: number) => {
    const deleteKey = `${mealType}-${itemIndex}`;

    try {
      // Add to deleting items set to show loader
      setDeletingItems((prev) => new Set(prev).add(deleteKey));

      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const selectedDateStr = date.toISOString().split('T')[0];
      await deleteMealItem(userId, selectedDateStr, mealType, itemIndex);

      // Update local state immediately after successful deletion
      setMeals((prevMeals) => {
        const updatedMeals = { ...prevMeals };
        if (updatedMeals[mealType]) {
          updatedMeals[mealType] = [...updatedMeals[mealType]];
          updatedMeals[mealType].splice(itemIndex, 1);
        }
        return updatedMeals;
      });

      // Fetch updated meals to ensure sync with server
      const updatedMealsData = await getMeals(userId, selectedDateStr);
      if (updatedMealsData) {
        setMeals(updatedMealsData);
      }
    } catch (error) {
      console.error('Error deleting meal item:', error);
      Alert.alert('Error', 'Failed to delete the food item. Please try again.');
    } finally {
      // Remove from deleting items set to hide loader
      setDeletingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(deleteKey);
        return newSet;
      });
    }
  };

  if (!hasGoals) {
    return (
      <ScrollView className="flex-1 bg-black">
        <View className="mb-4 flex-1 rounded-b-4xl bg-header_bg px-4 pb-3 pt-12">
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
      <View className="mb-4 flex-1 rounded-b-4xl bg-header_bg px-4 pb-3 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>

        <Text className="mb-4 text-4xl font-bold text-white">Diet</Text>
      </View>
      <View className="mb-4 px-4">
        <ViewDietPlan />

        <Text className="mb-2 text-xl font-bold text-white">Calories & Macros</Text>

        <View className="rounded-4xl bg-gray-90 p-4">
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            className="mb-10 flex h-16 flex-row items-center justify-between rounded-xl bg-gray-700 px-4  ">
            <Text className="text-lg text-white">{formatDate(date)}</Text>
            <CalendarDays size={24} color="white" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              testID="dateTimePicker"
              value={date}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}
          <DailyDietProgress
            currentCalories={totals.calories}
            targetCalories={goals.dailyCalories}
            clientId={userId}
            selectedDate={date.toISOString().split('T')[0]}
          />
        </View>

        <Text className="mb-2 mt-6 text-xl font-bold text-white">Add Food</Text>

        <View className="mb-2 flex-1 gap-2">
          {Object.entries(meals).map(([mealName, mealItems]) => (
            <View key={mealName} className="flex-1 gap-4 rounded-3xl bg-gray-90 p-4">
              <TouchableOpacity
                className="mb-2 flex-row items-center justify-between py-4"
                onPress={() =>
                  navigation.navigate('AddMeal', {
                    name: mealName,
                    date: date.toISOString().split('T')[0],
                  })
                }>
                <Text className="text-xl font-bold text-white">Add {mealName}</Text>
                {/* <FontAwesome
                  name="plus"
                  size={20}
                  color="white"
                  className="rounded-lg bg-gray-80 p-1.5"
                /> */}
                <View className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f1f23]">
                  <Text className="text-3xl font-bold text-white">+</Text>
                </View>
              </TouchableOpacity>

              {mealItems.length > 0 ? (
                mealItems.map((item, index) => {
                  const deleteKey = `${mealName}-${index}`;
                  const isDeleting = deletingItems.has(deleteKey);

                  return (
                    <View
                      key={index}
                      className="flex-row items-center justify-between border-t border-gray-700 p-2">
                      <View className="min-w-0 flex-1">
                        <Text
                          className="flex-1 flex-wrap text-lg text-white"
                          numberOfLines={2}
                          ellipsizeMode="tail">
                          {item.food_name}
                        </Text>
                        <Text className="text-base text-gray-300">
                          {item.quantity} {item.unit}
                        </Text>
                      </View>
                      <View className="ml-2 flex-row items-center gap-4">
                        <Text className="text-sm font-bold text-gray-300">
                          {item.calories} kcal
                        </Text>
                        <TouchableOpacity
                          onPress={() => handleDeleteItem(mealName, index)}
                          disabled={isDeleting}
                          className={`rounded-full p-2 ${isDeleting ? 'bg-red-400' : 'bg-red-500'}`}>
                          {isDeleting ? (
                            <ActivityIndicator size={16} color="white" />
                          ) : (
                            <FontAwesome name="trash" size={16} color="white" />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              ) : (
                <Text className="text-sm text-gray-400">No items added yet</Text>
              )}
            </View>
          ))}
        </View>

        <TouchableOpacity
          className="mb-12 items-center rounded-2xl border border-gray-400 py-4"
          onPress={() => setIsModalVisible(true)}>
          <Text className="text-xl font-semibold text-white/80">Add Extra Meal +</Text>
        </TouchableOpacity>
      </View>
      {isModalVisible && (
        <AddExtraMeal onClose={() => setIsModalVisible(false)} onAdd={addExtraMeal} />
      )}
    </ScrollView>
  );
}
