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
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import ImageUploadBox from '../components/ImageUploadBox';
import { handleAddExercise } from '~/api/trainer/AddExcercise';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useRoute } from '@react-navigation/native';
import { uploadVideoToDrive } from '~/api/trainer/AddWorkoutVideo';

const CreateWorkout = ({ navigation }: any) => {
  const [exerciseName, setExerciseName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [targetMuscles, setTargetMuscles] = useState<string[]>([]);
  const [muscleName, setMuscleName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Video states
  const [workoutVideoUri, setWorkoutVideoUri] = useState<string | null>(null);
  const [videoModalVisible, setVideoModalVisible] = useState<boolean>(false);
  const [videoUrlInput, setVideoUrlInput] = useState<string>('');

  const { fetchData } = useContext(TrainerContext);

  const handleAddMuscle = () => {
    if (muscleName.trim()) {
      setTargetMuscles([...targetMuscles, muscleName.trim()]);
      setMuscleName('');
    } else {
      Alert.alert('Error', 'Muscle name cannot be empty.');
    }
  };

  const pickVideo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Allow access to pick video.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
    });
    if (!result.cancelled) {
      console.log(result.assets[0].uri);
      setWorkoutVideoUri(result.assets[0].uri);
      setVideoUrlInput('');
      setVideoModalVisible(false);
    }
  };

  const handleSaveWorkout = async () => {
    const result = await uploadVideoToDrive(workoutVideoUri, 'vfitnes', 'video');
    console.log(result);
    if (!exerciseName.trim()) {
      Alert.alert('Error', 'Workout name is required.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Description is required.');
      return;
    }
    if (!targetMuscles.length) {
      Alert.alert('Error', 'Add at least one target muscle.');
      return;
    }
    if (!selectedImageUri) {
      Alert.alert('Error', 'Please upload a workout thumbnail.');
      return;
    }
    if (!workoutVideoUri && !videoUrlInput.trim()) {
      Alert.alert('Error', 'Please add a workout video or URL.');
      return;
    }

    setLoading(true);
    try {
      const workoutData = {
        workoutName: exerciseName.trim(),
        description: description.trim(),
        targetMuscles,
        workoutPicture: selectedImageUri,
        workoutVideo: workoutVideoUri || videoUrlInput.trim(),
      };
      const result = await handleAddExercise(workoutData);
      if (result.success) {
        Alert.alert('Success', result.message, [
          { text: 'OK', onPress: () => navigation.goBack() },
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
          {/* Workout Name */}
          <Text className="mb-1 text-xl font-semibold text-white">Enter Plan Name</Text>
          <TextInput
            placeholder="eg: Push Ups"
            placeholderTextColor="#A1A1AA"
            value={exerciseName}
            onChangeText={setExerciseName}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          {/* Description */}
          <Text className="mb-1 text-xl font-semibold text-white">Description</Text>
          <TextInput
            placeholder="Type something..."
            placeholderTextColor="#aaa"
            value={description}
            multiline
            textAlignVertical="top"
            onChangeText={setDescription}
            className="mb-6 h-48 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          {/* Target Muscles */}
          <Text className="mb-1 text-xl font-semibold text-white">Target Muscles</Text>
          {targetMuscles.length > 0 && (
            <View className="flex-row flex-wrap items-center gap-6 py-3">
              {targetMuscles.map((muscle, idx) => (
                <View
                  key={idx}
                  className="flex-row items-center gap-2 rounded-xl bg-gray-800 px-4 py-3">
                  <Text className="text-lg font-semibold text-white">{muscle}</Text>
                  <TouchableOpacity
                    onPress={() => setTargetMuscles((t) => t.filter((_, i) => i !== idx))}>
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
              onChangeText={setMuscleName}
              className="h-16 flex-1 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            />
            <TouchableOpacity
              className="h-16 items-center justify-center rounded-xl bg-red-600 px-10"
              onPress={handleAddMuscle}>
              <Text className="text-lg font-semibold text-white">Add</Text>
            </TouchableOpacity>
          </View>

          {/* Thumbnail Upload */}
          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          {/* Workout Video */}
          <Text className="mb-1 text-xl font-semibold text-white">Workout Video</Text>
          <TouchableOpacity
            className="mb-4 h-14 items-center justify-center rounded-xl bg-gray-800"
            onPress={() => setVideoModalVisible(true)}>
            <Text className="text-lg font-semibold text-white">
              {workoutVideoUri || videoUrlInput ? 'Change Video' : 'Add Video'}
            </Text>
          </TouchableOpacity>
          {(workoutVideoUri || videoUrlInput) && (
            <View className="mb-6 overflow-hidden rounded-xl bg-gray-900 p-4">
              {workoutVideoUri ? (
                <Video
                  source={{ uri: workoutVideoUri }}
                  style={{ width: '100%', height: 200 }}
                  useNativeControls
                  resizeMode="contain"
                />
              ) : (
                <Text className="text-center text-white">URL: {videoUrlInput}</Text>
              )}
            </View>
          )}

          {/* Save Button */}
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

      {/* Video Modal */}
      <Modal
        visible={videoModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setVideoModalVisible(false)}>
        <View className="flex-1 justify-end bg-black bg-opacity-60">
          <View className="rounded-t-3xl bg-gray-800 p-6">
            <Text className="mb-4 text-xl font-semibold text-white">Add Workout Video</Text>
            <TextInput
              placeholder="Paste video URL"
              placeholderTextColor="#A1A1AA"
              value={videoUrlInput}
              onChangeText={setVideoUrlInput}
              className="mb-4 h-14 rounded-xl bg-gray-700 px-4 text-white"
            />
            <TouchableOpacity
              className="mb-4 h-14 items-center justify-center rounded-xl bg-red-600"
              onPress={pickVideo}>
              <Text className="font-semibold text-white">Pick Video from Library</Text>
            </TouchableOpacity>
            <View className="flex-row justify-between">
              <TouchableOpacity
                className="mr-2 h-14 flex-1 items-center justify-center rounded-xl bg-gray-600"
                onPress={() => setVideoModalVisible(false)}>
                <Text className="font-semibold text-white">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="ml-2 h-14 flex-1 items-center justify-center rounded-xl bg-red-500"
                onPress={() => {
                  if (videoUrlInput.trim()) {
                    setWorkoutVideoUri(null);
                    setVideoModalVisible(false);
                  } else {
                    Alert.alert('Error', 'Enter a valid URL or pick a video.');
                  }
                }}>
                <Text className="font-semibold text-white">Save URL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CreateWorkout;
