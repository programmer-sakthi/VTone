import { View, Text, ScrollView, Image, Pressable } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

const AssignPlan = ({ navigation, route }: any) => {
  const { plan: initialPlan, clientId, planType } = route.params;
  const { workoutPlans, dietPlans } = useContext(TrainerContext);

  const [selectedPlan, setSelectedPlan] = useState(initialPlan);

  const plansToRender = planType === 'workout' ? workoutPlans : dietPlans;
  useEffect(() => {
    console.log(planType);
  }, []);
  const handleAssignPlan = () => {
    console.log('Assigning Plan:', selectedPlan);
  };

  return (
    <View className="flex-1 bg-black px-4 pt-6">
      <Text className="mb-4 ml-2 text-xl font-bold text-white">
        Assign {planType === 'workout' ? 'Workout' : 'Diet'} Plan
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {plansToRender.map((item: any) => {
          const isSelected = selectedPlan?.id === item.id;
          const imageUri = planType === 'workout' ? item.workoutPlanPicture : item.dietPlanPicture;
          const title = planType === 'workout' ? item.workoutPlanName : item.dietPlanName;

          return (
            <Pressable
              key={item.id}
              className="relative mt-6 px-6"
              onPress={() => setSelectedPlan(item)}>
              <Image
                source={{ uri: imageUri }}
                className="h-80 w-full rounded-3xl"
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-3xl"
              />
              <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
                {title}
              </Text>
              {isSelected && (
                <View className="absolute right-6 top-4 rounded-full bg-[#3688F7] px-3 py-1">
                  <Text className="font-medium text-white">Selected</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        onPress={handleAssignPlan}
        disabled={!selectedPlan}
        className={`mx-6 mb-8 mt-6 rounded-full py-4 ${
          selectedPlan ? 'bg-[#3688F7]' : 'bg-gray-600'
        }`}>
        <Text className="text-center text-lg font-bold text-white">Assign Plan</Text>
      </Pressable>
    </View>
  );
};

export default AssignPlan;
