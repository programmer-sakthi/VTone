import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getCustomFoods } from '~/api/client/customFoods';
import RecipeFoodPopup from './RecipeFoodPopup';

// Add a count property to FoodItem for favorites sorting
interface FoodItem {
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
  count?: number; // for favorites sorting
}

interface SearchResponse {
  foods: {
    food: FoodItem[];
    max_results: string;
    page_number: string;
    total_results: string;
  };
}

interface RecipeFoodSelectionProps {
  searchQuery: string;
  navigation: any;
  onSelect: (food: FoodItem) => void;
  activeTab: 'all' | 'favorites';
  setActiveTab: (tab: 'all' | 'favorites') => void;
}

const RecipeFoodSelection = ({
  searchQuery,
  navigation,
  onSelect,
  activeTab,
  setActiveTab,
}: RecipeFoodSelectionProps) => {
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [favoriteFoods, setFavoriteFoods] = useState<FoodItem[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [isPopupVisible, setIsPopupVisible] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (activeTab === 'all') {
        searchFoods(searchQuery);
        searchCustomFoods(searchQuery);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, activeTab]);

  useEffect(() => {
    if (activeTab === 'favorites') {
      fetchFavoriteFoods();
    }
  }, [activeTab]);

  const fetchFavoriteFoods = async () => {
    try {
      const storedFoods = await AsyncStorage.getItem('favoriteFoods');
      if (storedFoods) {
        const foods: FoodItem[] = JSON.parse(storedFoods);
        const sortedFoods = foods.sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 20);
        setFavoriteFoods(sortedFoods);
      }
    } catch (error) {
      console.error('Error fetching favorite foods:', error);
    }
  };

  const searchFoods = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    try {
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
      } // else leave as empty array
      setSearchResults(foods);
    } catch (error) {
      console.error('Error searching foods:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const searchCustomFoods = async (query: string) => {
    if (!query.trim()) {
      setCustomFoods([]);
      return;
    }
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return setCustomFoods([]);
      const allCustomFoods = await getCustomFoods(userId);
      const filtered = allCustomFoods.filter((item) =>
        item.food_name.toLowerCase().includes(query.toLowerCase())
      );
      setCustomFoods(filtered);
    } catch (error) {
      setCustomFoods([]);
    }
  };

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setIsPopupVisible(true);
  };

  const handleAddFood = (food: FoodItem) => {
    onSelect(food);
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-black">
      <ScrollView className="flex-1 px-4 pt-2">
        {activeTab === 'all' ? (
          <>
            {customFoods.length > 0 && (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Custom Foods</Text>
                {customFoods.map((item) => (
                  <TouchableOpacity
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4"
                    onPress={() => handleFoodSelect(item)}>
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg text-gray-400">
                        {item.calories} kcal • {item.protein}P {item.carbs}C {item.fat}F /{' '}
                        {item.unit}
                      </Text>
                    </View>
                    <FontAwesome name="chevron-right" size={20} color="white" />
                  </TouchableOpacity>
                ))}
              </>
            )}
            {searchResults.length > 0 ? (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Best Matches</Text>
                {searchResults.slice(0, 2).map((item) => (
                  <TouchableOpacity
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4"
                    onPress={() => handleFoodSelect(item)}>
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg  text-gray-400" numberOfLines={2}>
                        {item.food_description?.split('|')[0]}
                      </Text>
                    </View>
                    <FontAwesome name="chevron-right" size={20} color="white" />
                  </TouchableOpacity>
                ))}

                {searchResults.length > 2 && (
                  <>
                    <Text className="mb-2 text-xl font-semibold text-white">More Results</Text>
                    {searchResults.slice(2).map((item) => (
                      <TouchableOpacity
                        key={item.food_id}
                        className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4"
                        onPress={() => handleFoodSelect(item)}>
                        <View className="mr-3 flex-1">
                          <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                          <Text className="text-lg  text-gray-400" numberOfLines={2}>
                            {item.food_description?.split('|')[0]}
                          </Text>
                        </View>
                        <FontAwesome name="chevron-right" size={20} color="white" />
                      </TouchableOpacity>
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
        ) : (
          <>
            {favoriteFoods.length > 0 ? (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Your Favorites</Text>
                {favoriteFoods.map((item) => (
                  <TouchableOpacity
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4"
                    onPress={() => handleFoodSelect(item)}>
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                        {item.food_description}
                      </Text>
                    </View>
                    <FontAwesome name="chevron-right" size={20} color="white" />
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <Text className="text-center text-lg text-gray-400">No favorite foods yet</Text>
            )}
          </>
        )}
      </ScrollView>

      {isPopupVisible && selectedFood && (
        <RecipeFoodPopup
          onClose={() => {
            setIsPopupVisible(false);
            setSelectedFood(null);
          }}
          onAdd={handleAddFood}
          selectedFood={selectedFood as any}
        />
      )}
    </View>
  );
};

export default RecipeFoodSelection;
