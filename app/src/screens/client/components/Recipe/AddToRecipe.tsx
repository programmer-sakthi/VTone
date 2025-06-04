import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getRecipes } from '~/api/client/recipes';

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
  id: string;
  name: string;
  items: FoodItem[];
  created_at: Date;
}

interface AddToRecipeProps {
  onClose: () => void;
  onAdd: (recipe: Recipe) => void;
}

const AddToRecipe = ({ onClose, onAdd }: AddToRecipeProps) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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

    fetchRecipes();
  }, []);

  return (
    <View className="absolute bottom-0 left-0 right-0 max-h-[80%] rounded-t-3xl bg-[#1f1f23] p-4">
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-white">Add to Recipe</Text>
        <TouchableOpacity onPress={onClose}>
          <FontAwesome name="close" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {recipes.map((recipe) => (
          <TouchableOpacity
            key={recipe.id}
            className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-4"
            onPress={() => {
              onAdd(recipe);
              onClose();
            }}>
            <View>
              <Text className="text-lg font-semibold text-white">{recipe.name}</Text>
              <Text className="text-gray-300">
                {recipe.items.length} items •{' '}
                {recipe.items.reduce((sum, item) => sum + item.calories, 0)} kcal
              </Text>
            </View>
            <FontAwesome name="chevron-right" size={20} color="white" />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default AddToRecipe;
