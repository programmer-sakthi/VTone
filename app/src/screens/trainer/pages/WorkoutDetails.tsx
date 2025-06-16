import { Ionicons } from '@expo/vector-icons';
import { useContext } from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { handleDeleteWorkoutPlan } from '~/api/trainer/DeleteWorkoutPlan';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

const WorkoutDetails = ({ navigation, route }: any) => {
  const { plan } = route.params;
  const { fetchData, workoutData } = useContext(TrainerContext);

  const handleDelete = () => {
    Alert.alert(
      'Delete Workout Plan',
      `Are you sure you want to delete "${plan.workoutPlanName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const res = await handleDeleteWorkoutPlan(plan.workoutPlanId, plan.workoutPlanPicture);
            if (res.success) {
              Alert.alert('Deleted', res.message);
              fetchData();
              navigation.goBack();
            } else {
              Alert.alert('Error', res.message);
            }
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-black">
      <View className="h-4 rounded-b-3xl bg-header_bg" />

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="px-4 pt-4">
        <View className="mb-6 items-center">
          <Image
            source={{ uri: plan.workoutPlanPicture }}
            className="mb-4 h-40 w-40 rounded-2xl"
            resizeMode="cover"
          />
          <Text className="text-2xl font-bold text-white">{plan.workoutPlanName}</Text>
          <Text className="mt-1 text-base text-gray-400">{plan.workoutPlanTime}</Text>
          {/* <Text className="text-base text-gray-400">{plan.date}</Text> */}
        </View>

        <Text className="mb-4 text-xl font-semibold text-white">Exercises:</Text>

        {plan.exercises.map((exercise: any, index: number) => {
          const exerciseDetails = workoutData.find(
            (workout) => workout.workoutName === exercise.workoutName
          );

          return (
            <View key={index} className="mb-6 rounded-2xl bg-gray-90 p-4">
              <View className="flex-row items-center">
                {exerciseDetails?.workoutPicture && (
                  <Image
                    source={{ uri: exerciseDetails.workoutPicture }}
                    className="mr-4 h-16 w-16 rounded-lg"
                    resizeMode="cover"
                  />
                )}
                <View className="flex-1">
                  <Text className="text-lg font-bold text-white">{exercise.workoutName}</Text>
                  {exerciseDetails?.primaryMuscle && (
                    <Text className="text-sm text-gray-400">
                      Target: {exerciseDetails.primaryMuscle}
                      {exerciseDetails.secondaryMuscle
                        ? `, ${exerciseDetails.secondaryMuscle}`
                        : ''}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          );
        })}

        <TouchableOpacity
          onPress={() => navigation.navigate('Edit Workout Plan', { plan })}
          className="mt-6 h-14 items-center justify-center rounded-xl bg-red-500">
          <Text className="text-xl font-bold text-white">Edit Plan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleDelete}
          className="mt-4 h-14 flex-row items-center justify-center rounded-xl bg-gray-800">
          <Ionicons name="trash-outline" size={22} color="#ef4444" style={{ marginRight: 8 }} />
          <Text className="text-lg font-bold text-red-500">Delete Plan</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default WorkoutDetails;
