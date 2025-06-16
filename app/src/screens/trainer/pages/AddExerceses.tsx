import { Ionicons } from '@expo/vector-icons';
import { useContext, useEffect, useState } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

type Exercise = {
  workoutName: string;
};

type WorkoutData = {
  workoutName: string;
  workoutPicture: string;
  primaryMuscle?: string;
  secondaryMuscle?: string;
};

const AddExercises = ({ navigation, route }: any) => {
  const { exercises, setExercises } = route.params;
  const { workoutData } = useContext(TrainerContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);

  const filteredExercises = workoutData.filter((workout: { workoutName: string }) =>
    workout.workoutName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleSelect = (selected: boolean, exercise: { workoutName: string }) => {
    if (selected) {
      setSelectedExercises((prev) => [...prev, { workoutName: exercise.workoutName }]);
    } else {
      setSelectedExercises((prev) => prev.filter((ex) => ex.workoutName !== exercise.workoutName));
    }
  };

  useEffect(() => {
    setSelectedExercises(exercises?.map((ex: any) => ({ workoutName: ex.workoutName })) || []);
  }, [exercises]);

  const handleSaveExercises = () => {
    setExercises(selectedExercises);
    navigation.goBack();
  };

  const ExerciseCard = ({ exercise, isSelected, onToggle }: any) => {
    const workout = workoutData.find((w: WorkoutData) => w.workoutName === exercise.workoutName);

    return (
      <TouchableOpacity
        className="mb-4 flex-row items-center justify-between rounded-xl bg-gray-90 p-4"
        onPress={() => onToggle(!isSelected)}>
        <View className="flex-1 flex-row items-center">
          <Image
            source={{ uri: workout?.workoutPicture }}
            className="mr-4 h-16 w-16 rounded-lg"
            resizeMode="cover"
          />
          <View className="flex-1">
            <Text className="text-lg font-semibold text-white">{exercise.workoutName}</Text>
            {(workout?.primaryMuscle || workout?.secondaryMuscle) && (
              <Text className="text-sm text-gray-400">
                {workout.primaryMuscle}
                {workout.primaryMuscle && workout.secondaryMuscle ? ' • ' : ''}
                {workout.secondaryMuscle}
              </Text>
            )}
          </View>
        </View>
        <View
          className={`h-6 w-6 items-center justify-center rounded-md ${
            isSelected ? 'bg-red-500' : 'bg-gray-500'
          }`}>
          {isSelected && <Ionicons name="checkmark" size={18} color="white" />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-black">
      <View className="mb-4 rounded-b-3xl bg-header_bg px-4">
        <View className="mb-4 flex-row items-center rounded-4xl bg-black px-4 py-3">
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

      <ScrollView
        className="space-y-4 px-4"
        contentContainerStyle={{ paddingBottom: 180 }}
        showsVerticalScrollIndicator={false}>
        <Text className="text-xl font-semibold text-white">Added Exercises</Text>
        {selectedExercises.length > 0 ? (
          selectedExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.workoutName}
              exercise={exercise}
              isSelected={true}
              onToggle={(selected: boolean) => handleToggleSelect(selected, exercise)}
            />
          ))
        ) : (
          <Text className="text-gray-500">No exercises added yet.</Text>
        )}

        <Text className="mt-6 text-xl font-semibold text-white">Other Exercises</Text>
        {filteredExercises
          .filter((ex) => !selectedExercises.some((sel) => sel.workoutName === ex.workoutName))
          .map((exercise) => (
            <ExerciseCard
              key={exercise.workoutName}
              exercise={{ workoutName: exercise.workoutName }}
              isSelected={false}
              onToggle={(selected: boolean) => handleToggleSelect(selected, exercise)}
            />
          ))}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 bg-transparent p-4">
        <TouchableOpacity
          className="mt-10 h-14 items-center justify-center rounded-xl bg-gray-500"
          onPress={() => navigation.navigate('CreateWorkout')}>
          <Text className="text-xl font-bold text-white">Create new Exercise</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="mb-10 mt-4 h-14 items-center justify-center rounded-xl bg-red-500"
          onPress={handleSaveExercises}>
          <Text className="text-xl font-bold text-white">Save Exercises</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default AddExercises;
