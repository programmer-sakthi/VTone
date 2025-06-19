import { FontAwesome } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';

interface RecipeItem {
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
  items: RecipeItem[];
  created_at: Date;
}

interface RecipeDetailsProps {
  recipe: Recipe;
}

const RecipeDetails = ({ recipe }: RecipeDetailsProps) => {
  const totalCalories = recipe.items.reduce((sum, item) => sum + item.calories, 0);
  const totalProtein = recipe.items.reduce((sum, item) => sum + item.protein, 0);
  const totalCarbs = recipe.items.reduce((sum, item) => sum + item.carbs, 0);
  const totalFat = recipe.items.reduce((sum, item) => sum + item.fat, 0);

  return (
    <ScrollView className="flex-1 bg-black px-4 pt-2">
      <View className="mb-3 rounded-3xl bg-[#1f1f23] p-3">
        <Text className="mb-1 text-2xl font-bold text-white">{recipe.name}</Text>
        <View className="mb-4 flex-row items-center">
          <FontAwesome name="fire" size={20} color="#ff4444" />
          <Text className="ml-2 text-lg text-white">{totalCalories} kcal</Text>
        </View>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-sm text-gray-400">Protein</Text>
            <Text className="text-lg font-bold text-white">{totalProtein}g</Text>
          </View>
          <View className="items-center">
            <Text className="text-sm text-gray-400">Carbs</Text>
            <Text className="text-lg font-bold text-white">{totalCarbs}g</Text>
          </View>
          <View className="items-center">
            <Text className="text-sm text-gray-400">Fat</Text>
            <Text className="text-lg font-bold text-white">{totalFat}g</Text>
          </View>
        </View>
      </View>

      <Text className="mb-4 text-xl font-bold text-white">Ingredients</Text>
      {recipe.items.length > 0 ? (
        recipe.items.map((item, index) => (
          <View
            key={index}
            className="mb-3 flex-row items-center justify-between rounded-2xl bg-[#2f2f35] px-4 py-4">
            <View>
              <Text className="text-lg font-semibold text-white">{item.food_name}</Text>
              <Text className="text-gray-300">
                {item.quantity} {item.unit}
              </Text>
            </View>
            <Text className="text-sm font-bold text-gray-300">{item.calories} kcal</Text>
          </View>
        ))
      ) : (
        <Text className="text-center text-lg text-gray-400">No ingredients found.</Text>
      )}
    </ScrollView>
  );
};

export default RecipeDetails;
