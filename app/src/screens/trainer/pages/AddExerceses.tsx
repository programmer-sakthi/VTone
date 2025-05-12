import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ExerciseCard from '../components/ExerciseCard';
import { Exercise } from '~/types/Exercise';

const allExercises: Exercise[] = [
  {
    id: 1,
    name: 'Bench Press',
    img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1170&q=80',
    sets: [
      { weight: '', reps: '12' },
      { weight: '', reps: '12' },
      { weight: '', reps: '12' },
    ],
    targetMuscles: ['Chest', 'Triceps', 'Shoulders'],
  },
  {
    id: 2,
    name: 'Deadlift',
    img: 'https://images.unsplash.com/photo-1584467735871-ec2fefc3c9a7?auto=format&fit=crop&w=1170&q=80',
    sets: [
      { weight: '', reps: '6' },
      { weight: '', reps: '6' },
      { weight: '', reps: '6' },
      { weight: '', reps: '6' },
    ],
    targetMuscles: ['Lower Back', 'Glutes', 'Hamstrings', 'Forearms'],
  },
  {
    id: 3,
    name: 'Squat',
    img: 'https://images.unsplash.com/photo-1583454110550-4e8a1f80b9af?auto=format&fit=crop&w=1170&q=80',
    sets: [
      { weight: '', reps: '8' },
      { weight: '', reps: '8' },
      { weight: '', reps: '8' },
      { weight: '', reps: '8' },
    ],
    targetMuscles: ['Quads', 'Glutes', 'Hamstrings', 'Core'],
  },
  {
    id: 4,
    name: 'Overhead Press',
    img: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&w=1170&q=80',
    sets: [
      { weight: '', reps: '10' },
      { weight: '', reps: '10' },
      { weight: '', reps: '10' },
    ],
    targetMuscles: ['Shoulders', 'Triceps', 'Upper Chest'],
  },
  {
    id: 5,
    name: 'Barbell Row',
    img: 'https://images.unsplash.com/photo-1615393032551-bf6d0f3b4c4b?auto=format&fit=crop&w=1170&q=80',
    sets: [
      { weight: '', reps: '10' },
      { weight: '', reps: '10' },
      { weight: '', reps: '10' },
    ],
    targetMuscles: ['Lats', 'Rhomboids', 'Traps', 'Biceps'],
  },
];

const AddExercises = ({ navigation }: any) => {
  const { exerciseData }: any = useRoute().params || {};
  const [searchQuery, setSearchQuery] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>(allExercises);
  const [selectedExercises, setSelectedExercises] = useState<any[]>([]);

  const filteredExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleSelect = (selected: boolean, exercise: any) => {
    setSelectedExercises((prev) =>
      selected ? [...prev, exercise] : prev.filter((ex) => ex.id !== exercise.id)
    );
  };

  useEffect(() => {
    if (exerciseData) {
      console.log('Received data:', exerciseData);
    }
  }, []);

  const onChange = (exercise: Exercise) => {
    setExercises((prev) => prev.map((ex) => (ex.id === exercise.id ? exercise : ex)));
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
              key={exercise.id}
              exercise={exercise}
              selected
              onToggleSelect={handleToggleSelect}
              onChange={onChange}
            />
          ))
        ) : (
          <Text className="text-gray-500">No exercises added yet.</Text>
        )}

        <Text className="mt-6 text-xl font-semibold text-white">Other Exercises</Text>
        {filteredExercises
          .filter((ex) => !selectedExercises.some((sel) => sel.id === ex.id))
          .map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              selected={false}
              onToggleSelect={handleToggleSelect}
              onChange={onChange}
            />
          ))}
        <TouchableOpacity className="mt-10 h-14 items-center justify-center rounded-xl bg-gray-500"
          onPress={() => navigation.navigate('CreateWorkout')}>
          <Text className="text-xl font-bold text-white">Create new Exercise</Text>
        </TouchableOpacity>
        <TouchableOpacity className="mt-4 mb-10 h-14 items-center justify-center rounded-xl bg-red-500">
          <Text className="text-xl font-bold text-white">Save Plan</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default AddExercises;
