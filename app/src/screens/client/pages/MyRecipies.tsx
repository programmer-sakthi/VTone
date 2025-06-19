import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getTodayTotal, getWeeklyMealStats } from '~/api/client/getweekCaloriesData';
import { addMeal } from '~/api/client/meals';
import { addPoints } from '~/api/client/pointsService';
import { createRecipe, deleteRecipe, getRecipes } from '~/api/client/recipes';
import { UserContext } from '~/context/ClientContext';
import AddToRecipe from '../components/Recipe/AddToRecipe';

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

interface Recipe {
  name: string;
  items: FoodItem[];
  created_at: Date;
  id?: string;
}

interface Route {
  name: string;
  params?: {
    selectedFood?: FoodItem;
    mealType?: string;
    date?: string;
  };
}

const MyRecipies = ({ navigation, route }: any) => {
  const [recipeName, setRecipeName] = useState('');
  const [selectedFoods, setSelectedFoods] = useState<FoodItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const mealType = route?.params?.mealType || route?.params?.name;
  const date = route?.params?.date;
  const { user } = useContext(UserContext);

  useEffect(() => {
    fetchRecipes();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      const state = navigation.getState();
      const selectedFood = state.routes.find((r: Route) => r.name === 'MyRecipies')?.params
        ?.selectedFood;
      if (selectedFood) {
        setSelectedFoods((prev) => [...prev, selectedFood]);
        navigation.setParams({ selectedFood: undefined });
      }
    });

    return unsubscribe;
  }, [navigation]);

  const fetchRecipes = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const fetchedRecipes = await getRecipes(userId);
      setRecipes(fetchedRecipes);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddFood = () => {
    navigation.navigate('RecipeFoodSelection', {
      onSelect: (food: any) => {
        setSelectedFoods((prev) => [...prev, food]);
      },
    });
  };

  const handleCreateRecipe = async () => {
    if (!recipeName.trim() || selectedFoods.length === 0) return;

    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const newRecipe = {
        name: recipeName,
        items: selectedFoods,
        created_at: new Date(),
      };

      await createRecipe(userId, newRecipe);
      setRecipeName('');
      setSelectedFoods([]);
      fetchRecipes();
    } catch (error) {
      console.error('Error creating recipe:', error);
    }
  };

  const handleDeleteRecipe = async (recipeId: string) => {
    Alert.alert('Delete Recipe', 'Are you sure you want to delete this recipe?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const userId = await AsyncStorage.getItem('userId');
            if (!userId) return;

            await deleteRecipe(userId, recipeId);
            fetchRecipes();
          } catch (error) {
            console.error('Error deleting recipe:', error);
          }
        },
      },
    ]);
  };

  const handleRecipePress = (recipe: Recipe) => {
    navigation.navigate('RecipeDetails', { recipe });
  };

  const calculateRecipeTotals = (items: FoodItem[]) => {
    return items.reduce(
      (totals, item) => ({
        calories: totals.calories + (item.calories || 0),
        carbs: totals.carbs + (item.carbs || 0),
        protein: totals.protein + (item.protein || 0),
        fat: totals.fat + (item.fat || 0),
      }),
      { calories: 0, carbs: 0, protein: 0, fat: 0 }
    );
  };

  const handleAddRecipeToMeal = async (recipe: Recipe) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      // If no meal type is provided, show an alert
      if (!mealType) {
        Alert.alert(
          'Select Meal Type',
          'Please select a meal type first by clicking the "+" button in a specific meal section.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Add each food item from the recipe to the specified meal
      for (const food of recipe.items) {
        await addMeal(userId, mealType, food, date);
      }

      if (await getTodayTotal(userId, user?.goals.dailyCalories || 0)) {
        await addPoints(userId, 10);
      }
      const tt = await getWeeklyMealStats(userId, user?.goals.dailyCalories || 0);
      if (tt === 7) {
        await addPoints(userId, 100);
      }
      // Navigate back to DietPlan with updated meals
      navigation.navigate('DietPlan', {
        updatedMeals: {
          [mealType]: recipe.items,
        },
        selectedDate: date,
      });
    } catch (error) {
      console.error('Error adding recipe to meal:', error);
    }
  };

  return (
    <View className="flex-1 bg-black px-4 pt-2">
      <View className="mb-6 rounded-3xl bg-[#1f1f23] p-4">
        <Text className="mb-2 text-lg font-bold text-white">Create a recipe</Text>
        <TextInput
          className="mb-4 rounded-2xl bg-[#111114] px-4 py-4 text-base text-xl font-bold text-white"
          placeholder="Recipe Name"
          placeholderTextColor="#888"
          value={recipeName}
          onChangeText={setRecipeName}
        />
        <TouchableOpacity
          className="mb-4 items-center rounded-xl bg-red-500 py-3"
          onPress={handleAddFood}>
          <Text className="text-lg font-bold text-white">Add Food</Text>
        </TouchableOpacity>

        {selectedFoods.length > 0 ? (
          <View className="mb-4">
            <Text className="mb-2 text-lg font-bold text-white">Selected Foods</Text>
            {selectedFoods.map((food, index) => (
              <View
                key={index}
                className="mb-2 flex-row items-center justify-between rounded-xl bg-[#2f2f35] px-4 py-3">
                <View>
                  <Text className="font-semibold text-white">{food.food_name}</Text>
                  <Text className="text-gray-300">
                    {food.quantity} {food.unit} • {food.calories} kcal
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedFoods((prev) => prev.filter((_, i) => i !== index));
                  }}>
                  <Ionicons name="close-circle" size={24} color="white" />
                </TouchableOpacity>
              </View>
            ))}
            {recipeName.trim() && (
              <TouchableOpacity
                className="mt-2 items-center rounded-xl bg-green-500 py-3"
                onPress={handleCreateRecipe}>
                <Text className="text-lg font-bold text-white">Create Recipe</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <Text className="text-center text-lg text-gray-400">No foods selected.</Text>
        )}
      </View>

      {/* My Recipes List */}
      <Text className="mb-4 text-lg font-bold text-white">My recipes</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {recipes.length > 0 ? (
          recipes.map((recipe) => {
            const totals = calculateRecipeTotals(recipe.items);
            return (
              <TouchableOpacity
                key={recipe.id}
                className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-6"
                onPress={() => handleRecipePress(recipe)}>
                <View>
                  <Text className="text-xl font-semibold text-white">{recipe.name}</Text>
                  <Text className="text-gray-300">
                    {recipe.items.length} items • {totals.calories} kcal
                  </Text>
                  <Text className="text-sm text-gray-400">
                    P: {totals.protein}g • C: {totals.carbs}g • F: {totals.fat}g
                  </Text>
                </View>
                <View className="flex-row">
                  <TouchableOpacity
                    className="mr-2 h-10 w-10 items-center justify-center rounded-xl bg-red-500"
                    onPress={() => recipe.id && handleDeleteRecipe(recipe.id)}>
                    <Ionicons name="trash-outline" size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
                    onPress={() => handleAddRecipeToMeal(recipe)}>
                    <Text className="text-2xl text-white">+</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <Text className="text-center text-lg text-gray-400">No recipes found.</Text>
        )}
      </ScrollView>

      {isModalVisible && (
        <AddToRecipe
          onClose={() => setIsModalVisible(false)}
          onAdd={(recipe) => {
            navigation.navigate('DietPlan', {
              updatedMeals: {
                [recipe.name]: recipe.items,
              },
            });
          }}
        />
      )}
    </View>
  );
};

export default MyRecipies;
