import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import {
  addCustomFood,
  deleteCustomFood,
  getCustomFoods,
  updateCustomFood,
} from '~/api/client/customFoods';
import AddMealPopup from '../components/AddMealPopup';
import CustomFoodModal from '../components/CustomFoodModal';
import { FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { Loader } from 'lucide-react-native';

interface FoodItem {
  food_description?: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url?: string;
  count?: number;
  unit?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export default function MyFoods({ searchQuery, navigation, route }: any) {
  const { name, date }: any = useRoute().params;
  const [favoriteFoods, setFavoriteFoods] = useState<FoodItem[]>([]);
  const [customFoods, setCustomFoods] = useState<FoodItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [showCustomFoodModal, setShowCustomFoodModal] = useState(false);
  const [editFood, setEditFood] = useState<FoodItem | null>(null);
  const [userId, setUserId] = useState<string>('');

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

  const fetchCustomFoods = async () => {
    try {
      const uid = userId || (await AsyncStorage.getItem('userId'));
      if (!uid) return;
      setUserId(uid);
      const foods = await getCustomFoods(uid);
      setCustomFoods(foods);
    } catch (error) {
      console.error('Error fetching custom foods:', error);
    }
  };

  useEffect(() => {
    fetchFavoriteFoods();
    fetchCustomFoods();
  }, []);

  // Filter by search query
  const filteredFavoriteFoods = favoriteFoods.filter((item) =>
    item.food_name.toLowerCase().includes((searchQuery || '').toLowerCase())
  );
  const filteredCustomFoods = customFoods.filter((item) =>
    item.food_name.toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  const onAdd = () => {
    navigation.goBack();
  };

  const handleAddCustomFood = async (food: FoodItem) => {
    try {
      await addCustomFood(userId, food);
      fetchCustomFoods();
      setShowCustomFoodModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add custom food.');
    }
  };

  const handleEditCustomFood = async (food: FoodItem) => {
    try {
      await updateCustomFood(userId, food.food_id, food);
      fetchCustomFoods();
      setEditFood(null);
      setShowCustomFoodModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to update custom food.');
    }
  };

  const handleDeleteCustomFood = async (foodId: string) => {
    Alert.alert('Delete Food', 'Are you sure you want to delete this custom food?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCustomFood(userId, foodId);
            fetchCustomFoods();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete custom food.');
          }
        },
      },
    ]);
  };

  return (
    <View className=" flex-1 bg-black">
      <ScrollView className="flex-1 px-4 pt-2">
        {/* <Text className="mb-2 text-xl font-semibold text-white">My Foods</Text> */}
        <TouchableOpacity
          className="mb-4 my-2 items-center rounded-xl bg-gray-90 py-3"
          onPress={() => {
            setEditFood(null);
            setShowCustomFoodModal(true);
          }}>
          <Text className="text-lg font-bold text-white">Add Custom Food</Text>
        </TouchableOpacity>
        {isLoading ? (
          <View className="flex-1 items-center justify-center py-8">
            <ActivityIndicator size="large" color="#fff" />
            
          </View>
        ) : (
          <>
            {filteredCustomFoods.length > 0 && (
              <>
                <Text className="mb-2 text-lg font-semibold text-white">Custom Foods</Text>
                {filteredCustomFoods.map((item) => (
                  <View
                    key={item.food_id}
                    className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] p-2">
                    <View className="mx-3 flex-1">
                      <Text className="text-xl font-semibold text-white">{item.food_name}</Text>
                      <Text className="text-lg text-gray-400">
                        {item.calories} kcal{/* {item.protein}P {item.carbs}C {item.fat}F */}{' / '}{item.unit}
                      </Text>
                    </View>
                    <View className="flex gap-2 items-end">
                      <View className='flex-row '><TouchableOpacity
                        className="h-8 w-8 m-1 items-center justify-center rounded-xl bg-[#1f1f23]"
                        onPress={() => {
                          setEditFood(item);
                          setShowCustomFoodModal(true);
                        }}>
                        <Text className="text-xl text-white">
                          <MaterialIcons name="mode-edit-outline" size={20} color="white" />
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        className="h-8 w-8 m-1 items-center justify-center rounded-xl bg-red-500"
                        onPress={() => handleDeleteCustomFood(item.food_id)}>
                        <Text className="text-xl text-white">
                          <FontAwesome name="trash" size={16} color="white" />
                        </Text>
                      </TouchableOpacity>
                    </View>
                      <TouchableOpacity
                        className="h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
                        onPress={() => {
                          setIsModalVisible(true);
                          setSelectedFood(item);
                        }}>
                        <Text className="text-2xl text-white">+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}
            {/* {filteredFavoriteFoods.length > 0 && (
              <>
                <Text className="mb-2 text-lg font-semibold text-white">Favorite Foods</Text>
                {filteredFavoriteFoods.map((item) => (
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
            {filteredCustomFoods.length === 0 && filteredFavoriteFoods.length === 0 && (
              <Text className="text-center text-lg text-gray-400">No foods found.</Text>
            )} */}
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
      {showCustomFoodModal && (
        <CustomFoodModal
          visible={showCustomFoodModal}
          onClose={() => {
            setShowCustomFoodModal(false);
            setEditFood(null);
          }}
          onSave={(food) => {
            if (editFood) {
              handleEditCustomFood({ ...editFood, ...food });
            } else {
              handleAddCustomFood(food);
            }
          }}
          initialData={editFood}
        />
      )}
    </View>
  );
}
