import { FontAwesome } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Text, TouchableOpacity, View } from 'react-native';
import RecipeDetails from '../components/Recipe/RecipeDetails';

export default function RecipeDetailsScreen({ navigation, route }: any) {
  const { recipe } = route.params;

  return (
    <View className="flex-1 bg-black">
      <StatusBar style="light" />
      <View className="mb-2 rounded-b-3xl bg-header_bg px-4 pb-7 pt-8">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-white">Recipe Details</Text>
      </View>
      <RecipeDetails recipe={recipe} />
    </View>
  );
}
