import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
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

const MUSCLES = [
  { name: 'trapezius', side: 'Both' },
  { name: 'triceps', side: 'Both' },
  { name: 'forearm', side: 'Both' },
  { name: 'adductors', side: 'Both' },
  { name: 'calves', side: 'Both' },
  { name: 'hair', side: 'Both' },
  { name: 'neck', side: 'Both' },
  { name: 'deltoids', side: 'Both' },
  { name: 'hands', side: 'Both' },
  { name: 'feet', side: 'Both' },
  { name: 'head', side: 'Both (Front only for female)' },
  { name: 'ankles', side: 'Both (Front only for female)' },
  { name: 'tibialis', side: 'Front' },
  { name: 'obliques', side: 'Front' },
  { name: 'chest', side: 'Front' },
  { name: 'biceps', side: 'Front' },
  { name: 'abs', side: 'Front' },
  { name: 'quadriceps', side: 'Front' },
  { name: 'knees', side: 'Front' },
  { name: 'upper-back', side: 'Back' },
  { name: 'lower-back', side: 'Back' },
  { name: 'hamstring', side: 'Back' },
  { name: 'gluteal', side: 'Back' },
];

const ListWorkout = ({ navigation }: any) => {
  const [workouts, setWorkouts] = useState<WorkoutData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedMuscles, setSelectedMuscles] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const result = await fetchAllExercises();
      if (result.success && result.data) {
        setWorkouts(result.data);
        console.log(result.data);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredWorkouts = workouts.filter((workout) => {
    const matchesSearch = workout.workoutName.toLowerCase().includes(searchQuery.toLowerCase());
    if (selectedMuscles.length === 0) return matchesSearch;
    const muscles = [workout.primaryMuscle?.toLowerCase(), workout.secondaryMuscle?.toLowerCase()];
    const hasSelectedMuscle = selectedMuscles.some((muscle) =>
      muscles.includes(muscle.toLowerCase())
    );
    return matchesSearch && hasSelectedMuscle;
  });

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle]
    );
  };

  const clearFilters = () => setSelectedMuscles([]);

  const WorkoutCard = ({ workout }: { workout: WorkoutData }) => (
    <TouchableOpacity
      className="mb-4 flex-row items-center justify-between rounded-2xl bg-gray-90 p-4"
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
      <View className="p-1 items-center justify-center rounded-md bg-gray-500">
        <Ionicons name="chevron-forward" size={18} color="white" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-black">
<<<<<<< HEAD
      {/* Fixed Top Bar */}
      <View className="bg-header_bg px-4 pb-4 pt-10 rounded-b-3xl h-fit">
      <TouchableOpacity
                  className="my-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
                  onPress={() => navigation.goBack()}>
                  <FontAwesome name="chevron-left" size={18} color="white" />
                </TouchableOpacity>
        <Text className="mb-4 text-2xl font-bold text-white">Workouts</Text>
        <View className="flex-row items-center rounded-4xl bg-black px-4 py-1">
          <TextInput
            placeholder="Search Exercises ..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-xl font-semibold text-white"
          />
          <Ionicons name="search" size={24} color="white" />
=======
      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFilterModalVisible(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.7)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <View style={{ backgroundColor: '#18181b', borderRadius: 16, padding: 24, width: '85%' }}>
            <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>
              Filter by Muscle
            </Text>
            <FlatList
              data={MUSCLES}
              keyExtractor={(item) => item.name}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => toggleMuscle(item.name)}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View
                    style={{
                      height: 22,
                      width: 22,
                      borderRadius: 6,
                      borderWidth: 2,
                      borderColor: selectedMuscles.includes(item.name) ? '#22d3ee' : '#555',
                      backgroundColor: selectedMuscles.includes(item.name)
                        ? '#22d3ee'
                        : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                    }}>
                    {selectedMuscles.includes(item.name) && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text style={{ color: 'white', fontSize: 16 }}>{item.name}</Text>
                  <Text style={{ color: '#aaa', fontSize: 13, marginLeft: 8 }}>{item.side}</Text>
                </Pressable>
              )}
              style={{ maxHeight: 300, marginBottom: 16 }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <TouchableOpacity onPress={clearFilters} style={{ padding: 8 }}>
                <Text style={{ color: '#22d3ee', fontWeight: 'bold' }}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)} style={{ padding: 8 }}>
                <Text style={{ color: '#22d3ee', fontWeight: 'bold' }}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
>>>>>>> 8aa83100432c45d451300c4399b4224b3943b10b
        </View>
      </Modal>
      {/* Fixed Top Bar */}
      <View className="flex-row items-center justify-between bg-header_bg px-4 pb-4 pt-8">
        <View style={{ flex: 1 }}>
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
        <TouchableOpacity
          onPress={() => setFilterModalVisible(true)}
          style={{ marginLeft: 12, marginTop: 8 }}
          accessibilityLabel="Filter by muscle">
          <Ionicons
            name="filter"
            size={28}
            color={selectedMuscles.length > 0 ? '#22d3ee' : 'white'}
          />
        </TouchableOpacity>
      </View>
      {/* Scrollable List */}
      <ScrollView
        className="space-y-4 px-4"
        contentContainerStyle={{ paddingBottom: 180, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text className="text-gray-500 self-center p-5">Loading...</Text>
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
