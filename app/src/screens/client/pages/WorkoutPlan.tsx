import { Ionicons } from '@expo/vector-icons';
import { useContext, useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { fetchAssignedWorkouts } from '~/api/client/fetchAssignedWorkouts';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import LoaderSpinner from '~/components/LoaderSpinner';
import { UserContext } from '~/context/ClientContext';
import WorkoutExerciseItem from '../components/Workouts/WorkoutExerciseItem';
import WorkoutHeader from '../components/Workouts/WorkoutHeader';
import WorkoutStats from '../components/Workouts/WorkoutStats';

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

const formatWorkoutSets = (sets: any[]) => {
  if (!sets || !Array.isArray(sets)) {
    return [];
  }

  const formattedSets = sets.map((set) => {
    const formattedSet: { reps?: number; weight?: number; time?: number } = {};

    if (set.reps !== undefined) formattedSet.reps = set.reps;
    if (set.weight !== undefined) formattedSet.weight = set.weight;
    if (set.time !== undefined) formattedSet.time = set.time;

    return formattedSet;
  });

  return formattedSets;
};

const WorkoutPlan = ({ navigation }: any) => {
  const { user } = useContext(UserContext);
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [assignedWorkout, setAssignedWorkout] = useState<any>(null);
  const [workoutPlanDetails, setWorkoutPlanDetails] = useState<any>(null);

  useEffect(() => {
    const fetchWorkoutData = async () => {
      if (user) {
        const today = getToday();
        const assignedWorkoutData = await fetchAssignedWorkouts(user.id, today);
        setAssignedWorkout(assignedWorkoutData);

        if (assignedWorkoutData?.workoutPlanId) {
          const details = await fetchWorkoutPanDetails(assignedWorkoutData.workoutPlanId);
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

  if (!assignedWorkout || !workoutPlanDetails) {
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

      {/* Background image only for top portion */}
      <View className="absolute left-0 right-0 top-0 z-0 h-[420px]">
        <Image
          source={{ uri: workoutPlanDetails.workoutPlanPicture }}
          resizeMode="cover"
          className="absolute left-0 right-0 top-0 h-full w-full"
        />
        <View className="absolute inset-0 bg-black/40" />
      </View>

      <ScrollView className="flex-1">
        <View className="pb-20 pt-80">
          <WorkoutHeader
            exerciseCount={assignedWorkout.exercises?.length || 0}
            workoutPlanName={workoutPlanDetails.workoutPlanName}
            date={formatDate(today)}
          />
          <View className="rounded-t-3xl bg-[#111214] px-4 pt-12">
            <View className="mb-4 flex-row items-center justify-center">
              <Text className="text-2xl font-semibold text-white">Today</Text>
            </View>
            <View className="mb-4 h-px w-full bg-gray-400" />
            <WorkoutStats
              minutes={parseInt(workoutPlanDetails.workoutPlanTime) || 45}
              calories={assignedWorkout.caloriesBurned || 0}
              sets="3 - 4"
            />

            {assignedWorkout.exercises?.map((item: any, index: number) => {
              const exerciseData = workoutPlanDetails.excercies?.find(
                (e: any) => e.workoutName === item.exerciseId
              );
              return (
                <WorkoutExerciseItem
                  key={index}
                  workoutName={item.exerciseId}
                  sets={formatWorkoutSets(item.sets || [])}
                  isSelected={selectedWorkout === item.exerciseId}
                  onPress={() =>
                    setSelectedWorkout(selectedWorkout === item.exerciseId ? null : item.exerciseId)
                  }
                  imageUrl={exerciseData?.workoutPicture}
                />
              );
            })}

            {/* Start Workout button inside the workout list container */}
            <View className="mb-4 mt-8">
              <TouchableOpacity
                className="flex-row items-center justify-center rounded-full bg-red-500 p-4"
                onPress={() => navigation.navigate('WorkoutFlow')}>
                <Ionicons name="timer-outline" size={20} color="white" />
                <Text className="ml-2 text-2xl font-semibold text-white">Start Workout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default WorkoutPlan;
