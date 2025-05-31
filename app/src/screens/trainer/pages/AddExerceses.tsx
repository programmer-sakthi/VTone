import React, { useContext, useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

type Exercise = {
  workoutName: string;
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
      setSelectedExercises((prev) => [
        ...prev,
        { workoutName: exercise.workoutName }
      ]);
    } else {
      setSelectedExercises((prev) =>
        prev.filter((ex) => ex.workoutName !== exercise.workoutName)
      );
    }
  };

  useEffect(() => {
    setSelectedExercises(exercises);
  }, []);

  const handleSaveExercises = () => {
    setExercises(selectedExercises);
    navigation.goBack();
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
          selectedExercises.map((exercise) => {
            const workoutDetails = workoutData.find(w => w.workoutName === exercise.workoutName);
            return (
              <View key={exercise.workoutName} className="mb-6 rounded-2xl bg-gray-90 p-4">
                <View className="flex-row gap-4 items-center">
                  <Image 
                    source={{ uri: workoutDetails?.workoutPicture }} 
                    className="h-20 w-20 rounded-lg"
                  />
                  <View className="flex-1">
                    <View className="flex-row justify-between items-center">
                      <View className="flex-1">
                        <Text className="text-lg font-bold text-white">{exercise.workoutName}</Text>
                        {workoutDetails?.targetMuscles && (
                          <Text className="text-sm text-gray-400">{workoutDetails.targetMuscles.join(', ')}</Text>
                        )}
                      </View>
                      <TouchableOpacity
                        onPress={() => handleToggleSelect(false, exercise)}
                        className="bg-red-600 px-4 py-2 rounded-lg"
                      >
                        <Text className="text-white font-semibold">Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            );
          })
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
            <View key={exercise.workoutName} className="mb-6 rounded-2xl bg-gray-90 p-4">
              <View className="flex-row gap-4 items-center">
                <Image 
                  source={{ uri: exercise.workoutPicture }} 
                  className="h-20 w-20 rounded-lg"
                />
                <View className="flex-1 items-center">
                  <View className="flex-row justify-between items-center">
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-white">{exercise.workoutName}</Text>
                      <Text className="text-sm text-gray-400">{exercise.targetMuscles.join(', ')}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleToggleSelect(true, exercise)}
                      className="bg-red-500 px-4 py-2 rounded-lg"
                    >
                      <Text className="text-white font-semibold">Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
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

export default AddExercises;
