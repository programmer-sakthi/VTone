import { View, Text, TextInput, ScrollView, Pressable, Image } from 'react-native';
import React, { useContext, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TrainerContext } from '~/navigation/trainer/TrainerStack'; // Import TrainerContext

const TrainerDietPlan = ({ navigation }: any) => {
  const { dietPlans } = useContext(TrainerContext); // Access diet plans from TrainerContext
  const [searchQuery, setSearchQuery] = useState<string>(''); // State for search query

  // Filter diet plans based on search query
  const filteredDietPlans = dietPlans.filter((plan) =>
    plan.dietPlanName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View className="flex-1 bg-black px-4 pt-6">
      {/* Search Bar */}
      <View className="mb-4 flex-row items-center rounded-4xl bg-[#393C43] px-4 py-3">
        <TextInput
          placeholder="Search Plans"
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          className="flex-1 text-xl font-semibold text-white"
        />
        <Ionicons name="search" size={24} color="white" />
      </View>

      <Text className="mb-4 ml-2 text-xl font-bold text-white">Diet Plans</Text>

      {/* Scrollable List of Diet Plans */}
      <ScrollView className="flex-1">
        {filteredDietPlans.length > 0 ? (
          filteredDietPlans.map((plan) => (
            <Pressable
              key={plan.dietPlanName}
              className="relative mt-6 px-6"
              onPress={() => navigation.navigate('DietPlanDetails', { plan })} // Navigate to details screen
            >
              <Image
                source={{ uri: plan.dietPlanPicture }}
                className="h-80 w-full rounded-3xl"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
              />
              <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
                {plan.dietPlanName}
              </Text>
            </Pressable>
          ))
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-lg font-semibold text-gray-400">No diet plans found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default TrainerDietPlan;