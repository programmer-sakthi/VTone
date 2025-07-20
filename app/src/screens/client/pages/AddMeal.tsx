import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getCustomFoods } from '~/api/client/customFoods';
import AddMealPopup from '../components/AddMealPopup';

interface FoodItem {
  food_id: string;
  food_name: string;
  food_type: string;
  food_description?: string;
  food_url?: string;
  count?: number;
  unit?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

interface SearchResponse {
  foods: {
    food: FoodItem[];
    max_results: string;
    page_number: string;
    total_results: string;
  };
}

export default function AddMealScreen({ searchQuery, navigation, route }: any) {
  const { name, date, isRecipeMode, returnScreen }: any = useRoute().params;
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [userId, setUserId] = useState<string>('');

  const updateFavoriteFoods = async (food: FoodItem) => {
    try {
      const storedFoods = await AsyncStorage.getItem('favoriteFoods');
      let foods: FoodItem[] = [];

      if (storedFoods) {
        foods = JSON.parse(storedFoods);
      }

      const existingFoodIndex = foods.findIndex((f) => f.food_id === food.food_id);

      if (existingFoodIndex !== -1) {
        foods[existingFoodIndex].count = (foods[existingFoodIndex].count || 0) + 1;
      } else {
        foods.push({ ...food, count: 1 });
      }

      await AsyncStorage.setItem('favoriteFoods', JSON.stringify(foods));
    } catch (error) {
      console.error('Error updating favorite foods:', error);
    }
  };

  const searchFoods = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setCustomFoods([] as FoodItem[]);
      return;
    }

    setIsLoading(true);
    try {
      // FatSecret API
      const response = await fetch(
        `${process.env.BACKEND_URL}/api/fatsecret/search?q=${encodeURIComponent(query)}`
      ); 
      const data: SearchResponse = await response.json();
      
        
      let foods: FoodItem[] = [];
      if (data.foods && Array.isArray(data.foods.food)) {
        foods = data.foods.food;
      } else if (
        data.foods &&
        typeof data.foods.food === 'object' &&
        data.foods.food !== null &&
        !Array.isArray(data.foods.food) &&
        (data.foods.food as FoodItem).food_id &&
        (data.foods.food as FoodItem).food_name
      ) {
        foods = [data.foods.food as FoodItem];
      }
      setSearchResults(foods);
      // Custom Foods
      const uid = userId || (await AsyncStorage.getItem('userId'));
      if (uid) {
        setUserId(uid);
        const allCustomFoods = await getCustomFoods(uid);
        const filteredCustomFoods = allCustomFoods.filter((item) =>
          item.food_name.toLowerCase().includes(query.toLowerCase())
        );
        setCustomFoods(filteredCustomFoods);
      } else {
        setCustomFoods([] as FoodItem[]);
      }
    } catch (error) {
      console.error('Error searching foods:', error);
      setSearchResults([]);
      setCustomFoods([] as FoodItem[]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      searchFoods(searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const onAdd = () => {
    if (selectedFood) {
      updateFavoriteFoods(selectedFood);
    }

    if (isRecipeMode) {
      navigation.navigate(returnScreen || 'MyRecipies', {
        selectedFood: selectedFood,
      });
    } else {
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-black">
      <ScrollView className="flex-1 px-4 pt-2">
        {isLoading ? (
          <View className="flex-1 items-center justify-center py-8">
            <ActivityIndicator size="large" color="#fff" />
          </View>
        ) : (
          <>
            {customFoods.length > 0 && (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Custom Foods</Text>
                {customFoods.map((item) => (
                  <View
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-4">
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg text-gray-400">
                        {item.calories} kcal • {item.protein}P {item.carbs}C {item.fat}F /{' '}
                        {item.unit}
                      </Text>
                    </View>
                    <TouchableOpacity
                      className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f1f23]"
                      onPress={() => {
                        setIsModalVisible(true);
                        setSelectedFood(item);
                      }}>
                      <Text className="text-2xl text-white">+</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}
            {searchResults.length > 0 ? (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Best Matches</Text>
                {searchResults.slice(0, 2).map((item) => (
                  <View
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-4">
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                        {item.food_description?.split('|')[0]}
                      </Text>
                    </View>
                    <TouchableOpacity
                      className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f1f23]"
                      onPress={() => {
                        setIsModalVisible(true);
                        setSelectedFood(item);
                      }}>
                      <Text className="text-2xl text-white">+</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                {searchResults.length > 2 && (
                  <>
                    <Text className="mb-2 text-xl font-semibold text-white">More Results</Text>
                    {searchResults.slice(2).map((item) => (
                      <View
                        key={item.food_id}
                        className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-4">
                        <View className="mr-3 flex-1">
                          <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                          <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                            {item.food_description?.split('|')[0]}
                          </Text>
                        </View>
                        <TouchableOpacity
                          className="h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1f1f23]"
                          onPress={() => {
                            setIsModalVisible(true);
                            setSelectedFood(item);
                          }}>
                          <Text className="text-2xl text-white">+</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </>
                )}
              </>
            ) : (
              <Text className="text-center text-lg text-gray-400">
                No foods found for your search.
              </Text>
            )}
          </>
        )}
      </ScrollView>
      {isModalVisible && (
        <AddMealPopup
          onClose={() => setIsModalVisible(false)}
          onAdd={onAdd}
          selectedFood={selectedFood}
          mealType={name}
          date={date}
        />
      )}
    </View>
  );
}
