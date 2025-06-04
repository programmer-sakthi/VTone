import { FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import RecipeFoodSelection from '../components/Recipe/RecipeFoodSelection';

const RecipeFoodSelectionScreen = ({ navigation, route }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { onSelect } = route.params || {};

  return (
    <View className="flex-1 bg-black">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <FontAwesome name="arrow-left" size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-white">Select Food</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Search Input */}
      <View className="px-4">
        <TextInput
          className="mb-4 rounded-2xl bg-[#111114] px-4 py-4 text-base text-xl font-bold text-white"
          placeholder="Search foods..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Food Selection Component */}
      <RecipeFoodSelection searchQuery={searchQuery} navigation={navigation} onSelect={onSelect} />
    </View>
  );
};

export default RecipeFoodSelectionScreen;
