import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import RecipeFoodPopup from './RecipeFoodPopup';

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
}

const RecipeFoodSelection = ({ searchQuery, navigation, onSelect }: RecipeFoodSelectionProps) => {
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [favoriteFoods, setFavoriteFoods] = useState<FoodItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [isPopupVisible, setIsPopupVisible] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (activeTab === 'all') {
        searchFoods(searchQuery);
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
        `https://calorie-tracker-roan.vercel.app/api/searchFoods?q=${encodeURIComponent(query)}`
      );
      const data: SearchResponse = await response.json();
      setSearchResults(data.foods.food);
    } catch (error) {
      console.error('Error searching foods:', error);
    } finally {
      setIsLoading(false);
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
      {/* Tab Navigation */}
      <View className="flex-row border-b border-gray-800">
        <TouchableOpacity
          className={`flex-1 py-4 ${activeTab === 'all' ? 'border-b-2 border-red-500' : ''}`}
          onPress={() => setActiveTab('all')}>
          <Text
            className={`text-center text-lg ${activeTab === 'all' ? 'text-white' : 'text-gray-400'}`}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-4 ${activeTab === 'favorites' ? 'border-b-2 border-red-500' : ''}`}
          onPress={() => setActiveTab('favorites')}>
          <Text
            className={`text-center text-lg ${activeTab === 'favorites' ? 'text-white' : 'text-gray-400'}`}>
            Favorites
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-2">
        {activeTab === 'all' ? (
          <>
            {searchResults.length > 0 && (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Best Matches</Text>
                {searchResults.slice(0, 2).map((item) => (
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
                          <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                            {item.food_description}
                          </Text>
                        </View>
                        <FontAwesome name="chevron-right" size={20} color="white" />
                      </TouchableOpacity>
                    ))}
                  </>
                )}
              </>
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
          selectedFood={selectedFood}
        />
      )}
    </View>
  );
};

export default RecipeFoodSelection;
