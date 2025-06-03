import { Ionicons } from '@expo/vector-icons';
import { useContext, useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import StartupScreen from '~/components/StartUpScreen';
import { UserContext } from '~/context/ClientContext';
import ProgressiveOverloadGraph from '../components/Progress/ProgressiveOverloadGraph';
import WorkoutExerciseItem from '../components/Workouts/WorkoutExerciseItem';
import WorkoutHeader from '../components/Workouts/WorkoutHeader';
import WorkoutStats from '../components/Workouts/WorkoutStats';
import LoaderSpinner from '~/components/LoaderSpinner';

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const formatDate = (date: string) => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const WorkoutPlan = ({ navigation }: any) => {
  const { user } = useContext(UserContext);
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [workoutPlanDetails, setWorkoutPlanDetails] = useState<any>(null);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      if (user) {
        const today = getToday();
        const todayEntry = user.workoutPlanIdList?.find((entry: any) => entry.date === today);
        setTodayWorkout(todayEntry);

        if (todayEntry?.workoutPlanId) {
          const details = await fetchWorkoutPanDetails(todayEntry.workoutPlanId);
          setWorkoutPlanDetails(details);
        }

        setLoading(false);
      }
    };

    fetchWorkoutData();
  }, [user]);

  if (loading) {
    return <LoaderSpinner />;
  }

  if (!todayWorkout || !workoutPlanDetails) {
    return (
      <View className="flex-1 items-center justify-center bg-[#111214]">
        <Text className="text-xl text-white">No workout plan available for today</Text>
      </View>
    );
  }

  const today = getToday();

  return (
    <View className="relative flex-1 bg-[#111214]">
      <TouchableOpacity
        className="absolute left-6 top-12 z-10 h-10 w-10 items-center justify-center rounded-xl bg-gray-600/60"
        onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>
      <View className="absolute left-0 right-0 top-0 z-0 h-[700px]">
        <Image
          source={{ uri: workoutPlanDetails.workoutPlanPicture }}
          resizeMode="cover"
          className="absolute left-0 right-0 top-0 h-full w-full"
        />
        <View className="absolute inset-0 bg-black/40" />
      </View>

      <ScrollView className="sticky">
        <View className="pb-20 pt-96">
          <WorkoutHeader
            exerciseCount={workoutPlanDetails.excercies?.length || 0}
            date={formatDate(today)}
          />
          <View className="rounded-t-3xl bg-[#111214] px-4 pt-12">
            <View className="mb-4 flex-row items-center justify-center">
              <Text className="text-2xl font-semibold text-white">Today</Text>
            </View>
            <View className="mb-4 h-px w-full bg-gray-400" />
            <WorkoutStats
              minutes={parseInt(workoutPlanDetails.workoutPlanTime) || 45}
              calories={190}
              sets="3 - 4"
            />

            {workoutPlanDetails.excercies?.map((item: any, index: number) => {
              const exerciseData = todayWorkout.exercises?.find(
                (e: any) => e.workoutName === item.workoutName
              );
              return (
                <WorkoutExerciseItem
                  key={index}
                  workoutName={item.workoutName}
                  sets={exerciseData?.sets || []}
                  isSelected={selectedWorkout === item.workoutName}
                  onPress={() =>
                    setSelectedWorkout(
                      selectedWorkout === item.workoutName ? null : item.workoutName
                    )
                  }
                  imageUrl={item.workoutPicture}
                />
              );
            })}

            {/* {selectedWorkout && user?.id && (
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
            )} */}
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
