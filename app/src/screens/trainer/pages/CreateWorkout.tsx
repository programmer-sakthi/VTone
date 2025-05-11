import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import ImageUploadBox from '../components/ImageUploadBox';

const CreateWorkout = ({ navigation }: any) => {
  const [exerciseName, setExerciseName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [targetMuscles, setTargetMuscles] = useState<string[]>([]);
  const [muscleName, setMuscleName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
const handleAddMuscle = () =>{
    setTargetMuscles([...targetMuscles, muscleName]);
    setMuscleName('');
}
  return (
    <SafeAreaView className="flex-1 bg-black">
        <View className="mb-4 rounded-b-3xl bg-header_bg px-4 h-4" />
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
          {targetMuscles.length > 0 && <View className="flex-row flex-wrap items-center flex-1 gap-6 py-3">
              {targetMuscles.map((muscle, index) => (
                <View
                  key={index}
                  className="flex-row items-center gap-2 rounded-xl bg-gray-800 px-4 py-3">
                  <Text className="text-lg font-semibold text-white">{muscle}</Text>
                  <TouchableOpacity
                    onPress={() => setTargetMuscles(targetMuscles.filter((_, i) => i !== index))}>
                    <Text className="text-lg font-semibold text-red-600">X</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>}
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <TextInput
              placeholder="eg: Forearms"
              placeholderTextColor="#A1A1AA"
              value={muscleName}
              onChangeText={(text) => setMuscleName(text)}
              className="h-16 flex-1 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            />
            <TouchableOpacity className="h-16 items-center justify-center rounded-xl bg-red-600 px-10"
              onPress={handleAddMuscle}>
              <Text className="text-lg font-semibold text-white">Add</Text>
            </TouchableOpacity>
          </View>

          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          <TouchableOpacity className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500"
          onPress={() => navigation.goBack()}>
            <Text className="text-xl font-bold text-white">Save Workout</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreateWorkout;
