import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ExerciseCard from '../../components/ExerciseCard';
import { TrainerContext } from '~/navigation/trainer/TrainerStack'; // Import TrainerContext

type Exercise = {
  workoutName: string;
  sets: { weight: string; reps: string }[];
};


const AddNewExercises = ({ navigation, route }: any) => {
  const {exercises , setExercises } = route.params;
  const { workoutData } = useContext(TrainerContext); // Fetch workoutData from TrainerContext
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]); // State for selected exercises

  const filteredExercises = workoutData.filter((workout: { workoutName: string }) =>
    workout.workoutName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleSelect = (selected: boolean, exercise: { workoutName: string }) => {
    if (selected) {
      setSelectedExercises((prev) => [
        ...prev,
        { workoutName: exercise.workoutName, sets: [{ weight: '', reps: '' }] },
      ]);
    } else {
      setSelectedExercises((prev) =>
        prev.filter((ex) => ex.workoutName !== exercise.workoutName)
      );
    }
  };

  const handleExerciseChange = (updatedExercise: Exercise) => {
    setSelectedExercises((prev) =>
      prev.map((ex) =>
        ex.workoutName === updatedExercise.workoutName ? updatedExercise : ex
      )
    );
  };

  useEffect(() => {
    setSelectedExercises(exercises);
  }, []);
  const handleSaveExercises = () => {
    setExercises(selectedExercises); // Pass selected exercises back to AddWorkoutPlan
    navigation.goBack(); // Navigate back to AddWorkoutPlan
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

      <ScrollView className="space-y-4 px-4">
        <Text className="text-xl font-semibold text-white">Added Exercises</Text>
        {selectedExercises.length > 0 ? (
          selectedExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.workoutName}
              exercise={exercise}
              selected
              onToggleSelect={handleToggleSelect}
              onChange={handleExerciseChange}
            />
          ))
        ) : (
          <Text className="text-gray-500">No exercises added yet.</Text>
        )}

        <Text className="mt-6 text-xl font-semibold text-white">Other Exercises</Text>
        {filteredExercises
          .filter(
            (ex) =>
              !selectedExercises.some(
                (sel) => sel.workoutName === ex.workoutName
              )
          )
          .map((exercise) => (
            <ExerciseCard
              key={exercise.workoutName}
              exercise={{ workoutName: exercise.workoutName, sets: [] }}
              selected={false}
              onToggleSelect={handleToggleSelect}
              onChange={handleExerciseChange}
            />
          ))}

        <TouchableOpacity
          className="mt-10 h-14 items-center justify-center rounded-xl bg-gray-500"
          onPress={() => navigation.navigate('CreateWorkout')}>
          <Text className="text-xl font-bold text-white">Create new Exercise</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="mt-4 mb-10 h-14 items-center justify-center rounded-xl bg-red-500"
          onPress={handleSaveExercises}>
          <Text className="text-xl font-bold text-white">Save Exercises</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AddNewExercises;
