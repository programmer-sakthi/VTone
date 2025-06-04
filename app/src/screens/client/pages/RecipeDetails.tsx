import { FontAwesome } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import RecipeDetails from '../components/Recipe/RecipeDetails';

export default function RecipeDetailsScreen({ navigation, route }: any) {
  const { recipe } = route.params;

  return (
    <View className="flex-1 bg-black">
      <View className="mb-4 flex-1 rounded-b-3xl bg-header_bg px-4 py-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>
        <Text className="mb-4 text-4xl font-bold text-white">Recipe Details</Text>
      </View>
      <RecipeDetails recipe={recipe} />
    </View>
  );
}
