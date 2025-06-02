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

export default function AddMealScreen({ searchQuery , navigation, route }: any) {
  const { name, date }: any = useRoute().params;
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
    console.log(name, date);
  }, [name, date]);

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
