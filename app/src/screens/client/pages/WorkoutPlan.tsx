import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { addAttendance } from '~/api/client/attendence';
import { useContext, useEffect } from 'react';
import { UserContext } from '~/context/ClientContext';

const WorkoutPlan = ({ navigation }: any) => {
  const { workoutPlan } = useContext(UserContext);
  return (
    <View className="relative flex-1 bg-[#111214]">
      <TouchableOpacity
        className="absolute left-6 top-12 z-10 h-10 w-10 items-center justify-center rounded-xl bg-gray-600/60"
        onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>
      <View className="absolute left-0 right-0 top-0 z-0 h-[700px]">
        <Image
          source={require('~/constants/images/workout-bg.jpeg')} // replace with your image URL
          resizeMode="cover"
          className="absolute left-0 right-0 top-0 h-full w-full"
        />
        <View className="absolute inset-0 bg-black/40" />
      </View>

      <ScrollView className="sticky">
        <View className="pb-20 pt-96">
          <View className="mb-4 rounded-2xl bg-black/0 p-4">
            <Text className="mb-2 self-center rounded-lg border border-white px-3 py-1 text-center text-sm text-white">
              {workoutPlan?.excercies?.length || '6'} WORKOUTS
            </Text>
            <Text className="text-center text-5xl font-bold text-white">
              {workoutPlan?.workoutPlanName || 'Chest & Triceps'}
            </Text>
            <Text className="mt-1 text-center text-lg text-gray-300">
              Trainer {workoutPlan?.trainerId || 'Manoj'}
            </Text>
          </View>
          <View className=" rounded-t-3xl bg-[#111214] px-4 pt-12">
            <View className="mb-4 flex-row items-center justify-center">
              <Text className="text-2xl font-semibold text-white">Today</Text>
            </View>
            <View className="mb-4 h-px w-full bg-gray-400" />
            <View className="mb-6 h-fit flex-row justify-around py-4">
              <View className="items-center">
                <Text className="text-2xl font-semibold text-white">
                  {workoutPlan?.workoutPlanTime}
                </Text>
                <Text className="text-sm text-gray-400">Minutes</Text>
              </View>
              <View className="h-full w-px bg-gray-400" />
              <View className="items-center">
                <Text className="text-2xl font-semibold text-white">190</Text>
                <Text className="text-sm text-gray-400">Calories</Text>
              </View>
              <View className="h-full w-px bg-gray-400" />
              <View className="items-center">
                <Text className="text-2xl font-semibold text-white">3 - 4</Text>
                <Text className="text-sm text-gray-400">Sets</Text>
              </View>
            </View>

            {workoutPlan?.excercies.map((item, index) => (
              <View key={index} className="mb-4 flex-row items-center rounded-xl bg-[#24262B] p-3">
                <Image
                  source={{
                    uri: 'https://www.gymshark.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F8urtyqugdt2l%2F7DjCv2aBaPIABZ9wosGvJk%2F0d693d9d04fae848feac8779289e2d3c%2Fmobile-leg-exercises.jpg&w=3840&q=85',
                  }}
                  className="h-28 w-28 rounded-lg"
                />
                <View className="ml-4">
                  <Text className="text-2xl font-semibold text-white">{item?.workoutName}</Text>
                  <Text className="text-gray-300">{item?.sets.length} sets</Text>
                  <Text className="text-gray-300">10-15 reps each</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-4 left-4 right-4 z-10">
        <TouchableOpacity
          className="flex-row items-center justify-center rounded-full bg-red-500 p-4"
          onPress={async () => {
            navigation.navigate('WorkoutFlow');
            await addAttendance();
          }}>
          <Ionicons name="timer-outline" size={20} color="white" />
          <Text className="ml-2 text-2xl font-semibold text-white">Start Workout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WorkoutPlan;
