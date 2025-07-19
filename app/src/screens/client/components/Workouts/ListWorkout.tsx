import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { fetchAllExercises } from '~/api/trainer/FetchExcercise';

interface WorkoutData {
  workoutId: string;
  workoutName: string;
  description: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}

const ListWorkout = ({ navigation }: any) => {
  const [workouts, setWorkouts] = useState<WorkoutData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await fetchAllExercises();
      if (result.success && result.data) {
        setWorkouts(result.data);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredWorkouts = workouts.filter((workout) =>
    workout.workoutName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const WorkoutCard = ({ workout }: { workout: WorkoutData }) => (
    <TouchableOpacity
      className="mb-4 flex-row items-center justify-between rounded-xl bg-gray-90 p-4"
      onPress={() => navigation?.navigate?.('SingleWorkoutFlow', { workout })}>
      <View className="flex-1 flex-row items-center">
        <Image
          source={{ uri: workout.workoutPicture }}
          className="mr-4 h-16 w-16 rounded-lg"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="text-lg font-semibold text-white">{workout.workoutName}</Text>
          {(workout.primaryMuscle || workout.secondaryMuscle) && (
            <Text className="text-sm text-gray-400">
              {workout.primaryMuscle}
              {workout.primaryMuscle && workout.secondaryMuscle ? ' • ' : ''}
              {workout.secondaryMuscle}
            </Text>
          )}
        </View>
      </View>
      <View className="h-6 w-6 items-center justify-center rounded-md bg-gray-500">
        <Ionicons name="chevron-forward" size={18} color="white" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-black">
      {/* Fixed Top Bar */}
      <View className="bg-header_bg px-4 pb-4 pt-8">
        <Text className="mb-4 text-2xl font-bold text-white">All Workouts</Text>
        <View className="flex-row items-center rounded-4xl bg-black px-4 py-3">
          <TextInput
            placeholder="Search Exercises ..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-xl font-semibold text-white"
          />
          <Ionicons name="search" size={24} color="white" />
        </View>
      </View>
      {/* Scrollable List */}
      <ScrollView
        className="space-y-4 px-4"
        contentContainerStyle={{ paddingBottom: 180, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text className="text-gray-500">Loading...</Text>
        ) : filteredWorkouts.length > 0 ? (
          filteredWorkouts.map((workout) => (
            <WorkoutCard key={workout.workoutId} workout={workout} />
          ))
        ) : (
          <Text className="text-gray-500">No workouts found.</Text>
        )}
      </ScrollView>
    </View>
  );
};

export default ListWorkout;
