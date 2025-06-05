import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore';
import { useContext, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import { handleFetchWorkoutProgress } from '~/api/client/fetchWorkoutProgress';
import LoaderSpinner from '~/components/LoaderSpinner';
import { UserContext } from '~/context/ClientContext';
import { db } from '~/firebase/firebaseConfig';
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

interface WorkoutUnit {
  [key: string]: number;
}

interface Workout {
  workoutId: string;
  workoutName: string;
  description: string;
  targetMuscles: string[];
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
  assignedUnits: WorkoutUnit;
}

interface WorkoutProgress {
  workoutPlanId: string;
  workoutId: string;
  units: WorkoutUnit;
  timestamp: string;
}

interface WorkoutPlan {
  id: string;
  name: string;
  workouts: Workout[];
  startDate: string;
  endDate: string;
}

const WorkoutPlan = ({ route, navigation }: any) => {
  const { workoutPlanId } = route.params;
  const { user } = useContext(UserContext);
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [workoutPlanDetails, setWorkoutPlanDetails] = useState<any>(null);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [workoutProgress, setWorkoutProgress] = useState<WorkoutProgress[]>([]);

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

  useEffect(() => {
    fetchWorkoutPlan();
  }, []);

  const fetchWorkoutPlan = async () => {
    try {
      const workoutPlanRef = doc(db, 'WorkoutAssignments', workoutPlanId);
      const workoutPlanDoc = await getDoc(workoutPlanRef);

      if (workoutPlanDoc.exists()) {
        const planData = workoutPlanDoc.data();

        // Fetch details for each workout
        const workoutsWithDetails = await Promise.all(
          planData.workouts.map(async (workout: any) => {
            const workoutRef = doc(db, 'Workouts', workout.workoutId);
            const workoutDoc = await getDoc(workoutRef);
            if (workoutDoc.exists()) {
              return {
                ...workoutDoc.data(),
                workoutId: workout.workoutId,
                assignedUnits: workout.units,
              };
            }
            return null;
          })
        );

        setWorkoutPlan({
          id: workoutPlanId,
          name: planData.name,
          workouts: workoutsWithDetails.filter(Boolean),
          startDate: planData.startDate,
          endDate: planData.endDate,
        });

        // Fetch workout progress
        const progressResult = await handleFetchWorkoutProgress(planData.clientId, workoutPlanId);
        if (progressResult.success && progressResult.data) {
          setWorkoutProgress(progressResult.data);
        }
      }
    } catch (error) {
      console.error('Error fetching workout plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLatestProgress = (workoutId: string) => {
    const workoutProgresses = workoutProgress
      .filter((progress) => progress.workoutId === workoutId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return workoutProgresses[0]?.units || {};
  };

  const renderWorkoutDetails = (workout: Workout) => {
    const latestProgress = getLatestProgress(workout.workoutId);

    return (
      <View style={styles.workoutDetailsContainer}>
        <View style={styles.workoutHeader}>
          <Text style={styles.workoutName}>{workout.workoutName}</Text>
          <Text style={styles.workoutDescription}>{workout.description}</Text>
        </View>

        <View style={styles.targetMusclesContainer}>
          <Text style={styles.sectionTitle}>Target Muscles</Text>
          <View style={styles.muscleTagsContainer}>
            {workout.targetMuscles.map((muscle, index) => (
              <View key={index} style={styles.muscleTag}>
                <Text style={styles.muscleTagText}>{muscle}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.sectionTitle}>Progress</Text>
          <View style={styles.progressDetails}>
            {workout.exerciseType === 'reps' && (
              <View style={styles.progressItem}>
                <Text style={styles.progressLabel}>Reps</Text>
                <Text style={styles.progressValue}>
                  {latestProgress.reps || 0} / {workout.assignedUnits.reps}
                </Text>
              </View>
            )}

            {workout.exerciseType === 'repsAndWeight' && (
              <>
                <View style={styles.progressItem}>
                  <Text style={styles.progressLabel}>Reps</Text>
                  <Text style={styles.progressValue}>
                    {latestProgress.reps || 0} / {workout.assignedUnits.reps}
                  </Text>
                </View>
                <View style={styles.progressItem}>
                  <Text style={styles.progressLabel}>Weight (kg)</Text>
                  <Text style={styles.progressValue}>
                    {latestProgress.weight || 0} / {workout.assignedUnits.weight}
                  </Text>
                </View>
              </>
            )}

            {workout.exerciseType === 'time' && (
              <View style={styles.progressItem}>
                <Text style={styles.progressLabel}>Time (minutes)</Text>
                <Text style={styles.progressValue}>
                  {latestProgress.time || 0} / {workout.assignedUnits.time}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.mediaContainer}>
          {workout.workoutPicture && (
            <View style={styles.mediaItem}>
              <Text style={styles.sectionTitle}>Workout Image</Text>
              <Image
                source={{ uri: workout.workoutPicture }}
                style={styles.workoutImage}
                resizeMode="cover"
              />
            </View>
          )}

          {workout.workoutVideo && (
            <View style={styles.mediaItem}>
              <Text style={styles.sectionTitle}>Workout Video</Text>
              <TouchableOpacity
                style={styles.videoButton}
                onPress={() =>
                  navigation.navigate('WorkoutVideo', { videoUrl: workout.workoutVideo })
                }>
                <Text style={styles.videoButtonText}>Watch Video</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.startWorkoutButton}
          onPress={() => navigation.navigate('WorkoutFlow', { workout })}>
          <Text style={styles.startWorkoutButtonText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    );
  };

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  workoutDetailsContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  workoutHeader: {
    marginBottom: 16,
  },
  workoutName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  workoutDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  targetMusclesContainer: {
    marginBottom: 24,
  },
  muscleTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  muscleTagText: {
    color: '#1976d2',
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressDetails: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
  },
  progressItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  progressLabel: {
    fontSize: 16,
    color: '#495057',
  },
  progressValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  mediaContainer: {
    marginBottom: 24,
  },
  mediaItem: {
    marginBottom: 16,
  },
  workoutImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  videoButton: {
    backgroundColor: '#1976d2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  videoButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  startWorkoutButton: {
    backgroundColor: '#4caf50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  startWorkoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default WorkoutPlan;
