import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';

const WorkoutDetails = ({ navigation, route }: any) => {
  const { plan } = route.params;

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
          <Text className="text-base text-gray-400">{plan.date}</Text>
        </View>

        <Text className="mb-4 text-xl font-semibold text-white">Exercises:</Text>

        {plan.exercises.map((exercise: any, index: number) => (
          <View key={index} className="mb-6 rounded-2xl bg-gray-90 p-4">
            <Text className="mb-2 text-lg font-bold text-white">{exercise.workoutName}</Text>
            {exercise.sets && exercise.sets.length > 0 ? (
              exercise.sets.map((set: any, setIndex: number) => (
                <View key={setIndex} className="mb-2 ml-2">
                  <Text className="text-gray-300">
                    Set {setIndex + 1}: {set.reps} reps ----- {set.weight} kg
                  </Text>
                </View>
              ))
            ) : (
              <Text className="text-gray-400">No sets available</Text>
            )}
          </View>
        ))}
        
        <TouchableOpacity
          onPress={() => navigation.navigate('Edit Workout Plan', { plan })}
          className="mt-6 h-14 items-center justify-center rounded-xl bg-red-500"
        >
          <Text className="text-xl font-bold text-white">Edit Plan</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default WorkoutDetails;
