import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import AddMealPopup from '../components/AddMealPopup';

interface FoodItem {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
  count?: number;
}

interface SearchResponse {
  foods: {
    food: FoodItem[];
    max_results: string;
    page_number: string;
    total_results: string;
  };
}

export default function FavoriteMeals({ searchQuery, navigation, route }: any) {
  const { name, date }: any = useRoute().params;
  const [favoriteFoods, setFavoriteFoods] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const fetchFavoriteFoods = async () => {
    setIsLoading(true);
    try {
      const storedFoods = await AsyncStorage.getItem('favoriteFoods');
      if (storedFoods) {
        const foods: FoodItem[] = JSON.parse(storedFoods);
        // Sort by count and take top 20
        const sortedFoods = foods.sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 20);
        setFavoriteFoods(sortedFoods);
      }
    } catch (error) {
      console.error('Error fetching favorite foods:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFavoriteFoods();
  }, []);

  const onAdd = (updatedMeals: any) => {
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
            {favoriteFoods.length > 0 ? (
              <>
                <Text className="mb-2 text-xl font-semibold text-white">Your Favorites</Text>
                {favoriteFoods.map((item) => (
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
            ) : (
              <Text className="text-center text-lg text-gray-400">No favorite foods yet</Text>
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
