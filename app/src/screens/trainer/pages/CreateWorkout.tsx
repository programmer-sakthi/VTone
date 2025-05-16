import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import ImageUploadBox from '../components/ImageUploadBox';
import { handleAddExercise } from '~/api/trainer/AddExcercise'; // Import the AddExercise API
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useRoute } from '@react-navigation/native';

const CreateWorkout = ({ navigation }: any) => {
  const [exerciseName, setExerciseName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [targetMuscles, setTargetMuscles] = useState<string[]>([]);
  const [muscleName, setMuscleName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false); // State to handle loading
  const {fetchData} = useContext(TrainerContext);
  const route = useRoute();
  const handleAddMuscle = () => {
    if (muscleName.trim() !== '') {
      setTargetMuscles([...targetMuscles, muscleName]);
      setMuscleName('');
    } else {
      Alert.alert('Error', 'Muscle name cannot be empty.');
    }
  };

  const handleSaveWorkout = async () => {
    if (!exerciseName.trim()) {
      Alert.alert('Error', 'Workout name is required.');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Description is required.');
      return;
    }

    if (targetMuscles.length === 0) {
      Alert.alert('Error', 'Please add at least one target muscle.');
      return;
    }

    if (!selectedImageUri) {
      Alert.alert('Error', 'Please upload a workout thumbnail.');
      return;
    }

    setLoading(true);

    try {
      const workoutData = {
        workoutName: exerciseName,
        description,
        targetMuscles,
        workoutPicture: selectedImageUri,
      };

      // Call the handleAddExercise API
      const result = await handleAddExercise(workoutData);

      if (result.success) {
        Alert.alert('Success', result.message, [
          { text: 'OK', onPress: () => navigation.goBack() }, // Navigate back on success
        ]);

        fetchData(); 
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{
    console.log(route.name)
  },[])
  return (
    <SafeAreaView className="flex-1 bg-black">
      {route.name === 'CreateWorkout' && <View className="mb-4 rounded-b-3xl bg-header_bg px-4 h-4" /> }
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled">
          <Text className="mb-1 text-xl font-semibold text-white">Enter Plan Name</Text>
          <TextInput
            placeholder="eg: Push Ups"
            value={exerciseName}
            placeholderTextColor="#A1A1AA"
            onChangeText={(text) => setExerciseName(text)}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />
          <Text className="mb-1 text-xl font-semibold text-white">Description</Text>
          <TextInput
            className="mb-6 h-48 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            value={description}
            placeholder="Type something..."
            placeholderTextColor="#aaa"
            multiline
            textAlignVertical="top"
            onChangeText={(text) => setDescription(text)}
          />
          <Text className="mb-1 text-xl font-semibold text-white">Target Muscles</Text>
          {targetMuscles.length > 0 && (
            <View className="flex-row flex-wrap items-center flex-1 gap-6 py-3">
              {targetMuscles.map((muscle, index) => (
                <View
                  key={index}
                  className="flex-row items-center gap-2 rounded-xl bg-gray-800 px-4 py-3">
                  <Text className="text-lg font-semibold text-white">{muscle}</Text>
                  <TouchableOpacity
                    onPress={() =>
                      setTargetMuscles(targetMuscles.filter((_, i) => i !== index))
                    }>
                    <Text className="text-lg font-semibold text-red-600">X</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <TextInput
              placeholder="eg: Forearms"
              placeholderTextColor="#A1A1AA"
              value={muscleName}
              onChangeText={(text) => setMuscleName(text)}
              className="h-16 flex-1 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            />
            <TouchableOpacity
              className="h-16 items-center justify-center rounded-xl bg-red-600 px-10"
              onPress={handleAddMuscle}>
              <Text className="text-lg font-semibold text-white">Add</Text>
            </TouchableOpacity>
          </View>

          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          <TouchableOpacity
            className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500"
            onPress={handleSaveWorkout}
            disabled={loading}>
            <Text className="text-xl font-bold text-white">
              {loading ? 'Saving...' : 'Save Workout'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateWorkout;
