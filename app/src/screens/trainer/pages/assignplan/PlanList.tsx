import { View, Text, TextInput, ScrollView, Pressable, Image } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useNavigation } from '@react-navigation/native';
import { WorkoutPlanContext } from '~/navigation/trainer/ClientWorkoutPlanTabNavigation';

type NavigationType = {
  navigate: (screen: string, params: any) => void;
};

const PlanList = () => {
  const { workoutPlans, clients } = useContext(TrainerContext);
  const { clientId, selectedDate } = useContext(WorkoutPlanContext);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const navigation = useNavigation<NavigationType>();

  // Get the client's current workout plan for the selected date
  const clientData = clients.find((client) => client.id === clientId);
  const currentWorkoutPlan = clientData?.workoutPlanIdList?.find(
    (entry) => entry.date === selectedDate
  );

  // Filter workout plans based on search query
  const filteredWorkoutPlans = workoutPlans.filter((plan) =>
    plan.workoutPlanName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePlanPress = (plan: any) => {
    const isCurrentPlan = currentWorkoutPlan?.workoutPlanId === plan.workoutPlanId;
    navigation.navigate('Edit Plan', {
      plan,
      clientId,
      selectedDate,
      // Only pass existing exercises if this is the currently assigned plan
      existingExercises: isCurrentPlan ? currentWorkoutPlan?.exercises || [] : [],
      isCurrentPlan,
    });
  };

  return (
    <View className="flex-1 bg-black px-4 pt-6">
      {/* Search Bar */}
      <View className="mb-4 flex-row items-center rounded-4xl bg-[#393C43] px-4 py-2">
        <TextInput
          placeholder="Search Plans"
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          className="flex-1 text-xl font-semibold text-white"
        />
        <Ionicons name="search" size={24} color="white" />
      </View>

      <ScrollView className="flex-1">
        <Text className="mb-4 ml-2 text-xl font-bold text-white">Workout Plans</Text>
        {filteredWorkoutPlans.length > 0 ? (
          filteredWorkoutPlans.map((plan) => {
            const isSelected = currentWorkoutPlan?.workoutPlanId === plan.workoutPlanId;

            return (
              <View
                key={plan.workoutPlanId}
                className="relative mt-6  overflow-hidden rounded-3xl bg-gray-90/70">
                <Pressable onPress={() => handlePlanPress(plan)}>
                  <Image
                    source={{ uri: plan.workoutPlanPicture }}
                    className="h-60 w-full rounded-3xl"
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-3xl"
                  />
                  <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
                    {plan.workoutPlanName}
                  </Text>
                  {isSelected && (
                    <View className="absolute right-4 top-4 rounded-full bg-blue-500 px-4 py-2">
                      <Text className="font-semibold text-white">Currently Assigned</Text>
                    </View>
                  )}
                </Pressable>
              </View>
            );
          })
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-lg font-semibold text-gray-400">No workout plans found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default PlanList;
