import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AddMealPopup from '../components/AddMealPopup';

const categories = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

interface FoodItem {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
}

interface SearchResponse {
  foods: {
    food: FoodItem[];
    max_results: string;
    page_number: string;
    total_results: string;
  };
}

export default function AddMealScreen({ navigation, route }: any) {
  const { name, date }: any = useRoute().params;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState<string>('');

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

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      searchFoods(searchQuery);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const extractCalories = (description: string) => {
    const match = description.match(/Calories: (\d+)kcal/);
    return match ? parseInt(match[1]) : 0;
  };

  const onAdd = (updatedMeals: any) => {
    // Pass both the updated meals and the current date back to DietPlan screen
    navigation.navigate('DietPlan', {
      updatedMeals,
      selectedDate: date,
    });
  };

  return (
    <View className="flex-1 bg-black">
      <View className="rounded-b-3xl bg-header_bg p-4 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mb-4 text-3xl font-bold text-white">Add Meal</Text>

        <View className="mb-4 flex-row items-center rounded-xl bg-[#111214] px-4 py-3">
          <TextInput
            placeholder="Search food..."
            placeholderTextColor="#999"
            className="flex-1 text-lg text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={24} color="white" />
        </View>

        <View className="mb-4 flex-row justify-between">
          {categories.map((cat, index) => (
            <TouchableOpacity
              key={index}
              className={`rounded-xl px-4 py-2 ${cat === name ? 'bg-red-500' : 'bg-[#3a3a40]'}`}>
              <Text
                className={`text-base font-medium text-white ${
                  cat === 'Lunch' ? 'text-white' : 'text-gray-300'
                }`}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-2">
        {isLoading ? (
          <View className="flex-1 items-center justify-center py-8">
            <ActivityIndicator size="large" color="#fff" />
          </View>
        ) : (
          <>
            {searchResults.length > 0 && (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Best Matches</Text>
                {searchResults.slice(0, 2).map((item) => (
                  <View
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4">
                    <View className="mr-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                        {item.food_description}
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
                        className="mb-3 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-4">
                        <View className="mr-3 flex-1">
                          <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                          <Text className="text-lg italic text-gray-400" numberOfLines={2}>
                            {item.food_description}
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
