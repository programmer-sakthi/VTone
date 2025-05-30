import React, { useContext, useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import dayjs from 'dayjs';
import { assignWorkoutPlanToClient } from '~/api/trainer/AssignWorkoutPlanToClient';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

const AssignPlan = ({ navigation, route }: any) => {
  const { plan: initialPlan, clientId, planType, selectedDate } = route.params;
  const { clients, workoutPlans, dietPlans, fetchData } = useContext(TrainerContext);

  // Find the clientData based on clientId from context
  const clientData = clients.find((client: any) => client.id === clientId);

  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [assigning, setAssigning] = useState(false);

  const plansToRender = planType === 'workout' ? workoutPlans : dietPlans;

  // Handler for assigning plan
  const handleAssignPlan = async () => {
    if (!selectedPlan) return;
    setAssigning(true);
    try {
      if (planType === 'workout') {
        const result = await assignWorkoutPlanToClient(
          clientId,
          dayjs(selectedDate).format('YYYY-MM-DD'),
          selectedPlan.workoutPlanId,
        );
        if (result.success) {
          Alert.alert('Success', 'Workout plan assigned successfully!', [
            {
              text: 'OK',
              onPress: () => {
                fetchData();
                navigation.goBack();
              }
            }
          ]);
        }
      } else {
        const userRef = doc(db, 'Clients', clientId);
        await updateDoc(userRef, { dietPlanId: selectedPlan.dietPlanId });
        Alert.alert('Success', 'Diet plan assigned successfully!', [
          {
            text: 'OK',
            onPress: () => {
              fetchData();
              navigation.goBack();
            }
          }
        ]);
      }
    } catch (error: any) {
      console.error('Error assigning plan:', error);
      Alert.alert('Error', error.message || 'Failed to assign plan');
    } finally {
      setAssigning(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <View className="h-4 rounded-b-3xl bg-header_bg" />
      <Text className="mb-4 ml-2 text-xl font-bold text-white">
        Assign {planType === 'workout' ? 'Workout' : 'Diet'} Plan
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {plansToRender.map((item: any) => {
          const isSelected =
            planType === 'workout'
              ? selectedPlan?.workoutPlanId === item.workoutPlanId
              : selectedPlan?.dietPlanId === item.dietPlanId;
          const imageUri = planType === 'workout' ? item.workoutPlanPicture : item.dietPlanPicture;
          const title = planType === 'workout' ? item.workoutPlanName : item.dietPlanName;

          return (
            <Pressable
              key={planType === 'workout' ? item.workoutPlanId : item.dietPlanId}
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
        disabled={!selectedPlan || assigning}
        className={`mx-6 mb-2 mt-6 rounded-full py-4 ${
          selectedPlan && !assigning ? 'bg-red-500' : 'bg-gray-600'
        }`}>
        <Text className="text-center text-lg font-bold text-white">
          {assigning ? 'Assigning...' : 'Assign Plan'}
        </Text>
      </Pressable>
      {assigning && (
        <Text className="mb-8 text-center text-base text-white">Assigning, please wait...</Text>
      )}
    </View>
  );
};

export default AssignPlan;

