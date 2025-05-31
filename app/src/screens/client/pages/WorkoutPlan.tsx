import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useContext, useEffect, useState } from 'react';
import StartupScreen from '~/components/StartUpScreen';
import { UserContext } from '~/context/ClientContext';
import ProgressiveOverloadGraph from '../components/Progress/ProgressiveOverloadGraph';

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const WorkoutPlan = ({ navigation }: any) => {
  const { user } = useContext(UserContext);
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);

  useEffect(() => {
    if (user) {
      const today = getToday();
      const todayEntry = user.workoutPlanIdList?.find((entry: any) => entry.date === today);
      setTodayWorkout(todayEntry);
      setLoading(false);
    }
  }, [user]);

  if (loading) {
    return <StartupScreen />;
  }

  if (!todayWorkout) {
    return (
      <View className="flex-1 items-center justify-center bg-[#111214]">
        <Text className="text-xl text-white">No workout plan available for today</Text>
      </View>
    );
  }

  return (
    <View className="relative flex-1 bg-[#111214]">
      <TouchableOpacity
        className="absolute left-6 top-12 z-10 h-10 w-10 items-center justify-center rounded-xl bg-gray-600/60"
        onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>
      <View className="absolute left-0 right-0 top-0 z-0 h-[700px]">
        <Image
          source={require('~/constants/images/workout-bg.jpeg')}
          resizeMode="cover"
          className="absolute left-0 right-0 top-0 h-full w-full"
        />
        <View className="absolute inset-0 bg-black/40" />
      </View>

      <ScrollView className="sticky">
        <View className="pb-20 pt-96">
          <View className="mb-4 rounded-2xl bg-black/0 p-4">
            <Text className="mb-2 self-center rounded-lg border border-white px-3 py-1 text-center text-sm text-white">
              {todayWorkout.exercises?.length || 0} WORKOUTS
            </Text>
            <Text className="text-center text-5xl font-bold text-white">Today's Workout</Text>
            <Text className="mt-1 text-center text-lg text-gray-300">{todayWorkout.date}</Text>
          </View>
          <View className="rounded-t-3xl bg-[#111214] px-4 pt-12">
            <View className="mb-4 flex-row items-center justify-center">
              <Text className="text-2xl font-semibold text-white">Today</Text>
            </View>
            <View className="mb-4 h-px w-full bg-gray-400" />
            <View className="mb-6 h-fit flex-row justify-around py-4">
              <View className="items-center">
                <Text className="text-2xl font-semibold text-white">45</Text>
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

            {todayWorkout.exercises?.map(
              (item: { workoutName: string; sets: any[] }, index: number) => (
                <TouchableOpacity
                  key={index}
                  className="mb-4 flex-row items-center rounded-xl bg-[#24262B] p-3"
                  onPress={() =>
                    setSelectedWorkout(
                      selectedWorkout === item.workoutName ? null : item.workoutName
                    )
                  }>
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
                </TouchableOpacity>
              )
            )}

            {selectedWorkout && user?.id && (
              <View className="mt-4">
                <ProgressiveOverloadGraph
                  clientId={user.id}
                  workoutName={selectedWorkout}
                  type="weight"
                />
                <ProgressiveOverloadGraph
                  clientId={user.id}
                  workoutName={selectedWorkout}
                  type="reps"
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-4 left-4 right-4 z-10">
        <TouchableOpacity
          className="flex-row items-center justify-center rounded-full bg-red-500 p-4"
          onPress={() => navigation.navigate('WorkoutFlow')}>
          <Ionicons name="timer-outline" size={20} color="white" />
          <Text className="ml-2 text-2xl font-semibold text-white">Start Workout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WorkoutPlan;
