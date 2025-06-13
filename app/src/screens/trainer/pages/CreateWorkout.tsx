import { Picker } from '@react-native-picker/picker';
import { useRoute } from '@react-navigation/native';
import { ResizeMode, Video } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { handleAddExercise } from '~/api/trainer/AddExcercise';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import ImageUploadBox from '../components/ImageUploadBox';

const MUSCLE_OPTIONS = [
  'trapezius',
  'triceps',
  'forearm',
  'adductors',
  'calves',
  'hair',
  'neck',
  'deltoids',
  'hands',
  'feet',
  'head',
  'ankles',
  'tibialis',
  'obliques',
  'chest',
  'biceps',
  'abs',
  'quadriceps',
  'knees',
  'upper-back',
  'lower-back',
  'hamstring',
  'gluteal',
];

const CreateWorkout = ({ navigation }: any) => {
  const route = useRoute();
  const [exerciseName, setExerciseName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [primaryMuscle, setPrimaryMuscle] = useState<string>('');
  const [secondaryMuscle, setSecondaryMuscle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Video states
  const [workoutVideoUri, setWorkoutVideoUri] = useState<string | null>(null);
  const [videoModalVisible, setVideoModalVisible] = useState<boolean>(false);
  const [videoUrlInput, setVideoUrlInput] = useState<string>('');

  const { fetchData } = useContext(TrainerContext);

  const [exerciseType, setExerciseType] = useState<'reps' | 'repsAndWeight' | 'time'>('reps');
  const [units, setUnits] = useState<string[]>(['reps']);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status: libStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        const { status: camStatus } = await ImagePicker.requestCameraPermissionsAsync();
        if (libStatus !== 'granted' || camStatus !== 'granted') {
          Alert.alert('Permission needed', 'We need permission to access your photos and camera.');
        }
      }
    })();
  }, []);

  const handleExerciseTypeChange = (type: 'reps' | 'repsAndWeight' | 'time') => {
    setExerciseType(type);
    switch (type) {
      case 'reps':
        setUnits(['reps']);
        break;
      case 'repsAndWeight':
        setUnits(['reps', 'weight']);
        break;
      case 'time':
        setUnits(['time']);
        break;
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
    if (!primaryMuscle) {
      Alert.alert('Error', 'Please select a primary muscle.');
      return;
    }
    if (!selectedImageUri) {
      Alert.alert('Error', 'Please upload a workout thumbnail.');
      return;
    }
    if (!workoutVideoUri) {
      Alert.alert('Error', 'Please add a workout video or URL.');
      return;
    }

    setLoading(true);
    try {
      const workoutData = {
        workoutName: exerciseName.trim(),
        description: description.trim(),
        primaryMuscle,
        secondaryMuscle,
        workoutPicture: selectedImageUri,
        workoutVideo: workoutVideoUri,
        exerciseType,
        units,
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

  useEffect(() => {
    console.log(route.name);
  }, []);

  const pickVideo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 0.7,
    });
    if (!result.canceled) {
      setWorkoutVideoUri(result.assets[0].uri);
      setVideoModalVisible(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {route.name === 'CreateWorkout' && (
        <View className="mb-4 h-4 rounded-b-3xl bg-header_bg px-4" />
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled">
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

          {/* Primary Muscle */}
          <Text className="mb-1 text-xl font-semibold text-white">Primary Muscle</Text>
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <Picker
              selectedValue={primaryMuscle}
              onValueChange={(value) => setPrimaryMuscle(value)}
              style={{ flex: 1, backgroundColor: '#111827', borderRadius: 24, color: 'white' }}
              className="rounded-xl bg-gray-900">
              <Picker.Item label="Select Primary Muscle" value="" />
              {MUSCLE_OPTIONS.map((muscle) => (
                <Picker.Item key={muscle} label={muscle} value={muscle} />
              ))}
            </Picker>
          </View>

          {/* Secondary Muscle */}
          <Text className="mb-1 text-xl font-semibold text-white">Secondary Muscle</Text>
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <Picker
              selectedValue={secondaryMuscle}
              onValueChange={(value) => setSecondaryMuscle(value)}
              style={{ flex: 1, backgroundColor: '#111827', borderRadius: 24, color: 'white' }}
              className="rounded-xl bg-gray-900">
              <Picker.Item label="Select Secondary Muscle" value="" />
              {MUSCLE_OPTIONS.map((muscle) => (
                <Picker.Item key={muscle} label={muscle} value={muscle} />
              ))}
            </Picker>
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
              {workoutVideoUri ? 'Change Video' : 'Add Video'}
            </Text>
          </TouchableOpacity>
          {workoutVideoUri && (
            <View className="mb-6 overflow-hidden rounded-xl bg-gray-900 p-4">
              <Video
                source={{ uri: workoutVideoUri }}
                style={{ width: '100%', height: 400 }}
                className="rounded-2xl"
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
                shouldPlay={true}
                isLooping={true}
              />
            </View>
          )}

          {/* Exercise Type */}
          <Text className="mb-1 text-xl font-semibold text-white">Exercise Type</Text>
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <Picker
              selectedValue={exerciseType}
              onValueChange={(value) => handleExerciseTypeChange(value)}
              style={{ flex: 1, backgroundColor: '#111827', borderRadius: 24, color: 'white' }}
              className="rounded-xl bg-gray-900">
              <Picker.Item label="Reps Only" value="reps" />
              <Picker.Item label="Reps and Weight" value="repsAndWeight" />
              <Picker.Item label="Time Based" value="time" />
            </Picker>
          </View>

          {/* Units */}
          <Text className="mb-1 text-xl font-semibold text-white">Units</Text>
          {units.length > 0 && (
            <View className="flex-row flex-wrap items-center gap-6 py-3">
              {units.map((unit, idx) => (
                <View
                  key={idx}
                  className="flex-row items-center gap-2 rounded-xl bg-gray-800 px-4 py-3">
                  <Text className="text-lg font-semibold text-white">{unit}</Text>
                  {/* <TouchableOpacity onPress={() => setUnits((u) => u.filter((_, i) => i !== idx))}>
                    <Text className="text-lg font-semibold text-red-600">X</Text>
                  </TouchableOpacity> */}
                </View>
              ))}
            </View>
          )}
          {/* <View className="mb-6 flex-row items-center gap-4 py-3">
            <TextInput
              placeholder="eg: Weight"
              placeholderTextColor="#A1A1AA"
              value={muscleName}
              onChangeText={setMuscleName}
              className="h-16 flex-1 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            />
            <TouchableOpacity
              className="h-16 items-center justify-center rounded-xl bg-red-600 px-10"
              onPress={() => setUnits((u) => [...u, muscleName.trim()])}>
              <Text className="text-lg font-semibold text-white">Add</Text>
            </TouchableOpacity>
          </View> */}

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
      <Modal visible={videoModalVisible}>
        <View className="flex-1 justify-end bg-black bg-opacity-60">
          <View className="rounded-t-3xl bg-gray-800 p-6">
            <Text className="mb-4 text-xl font-semibold text-white">Add Workout Video</Text>

            {/* Option 1: Paste URL */}
            <TextInput
              placeholder="Paste video URL"
              placeholderTextColor="#A1A1AA"
              value={videoUrlInput}
              onChangeText={setVideoUrlInput}
              className="mb-4 h-14 rounded-xl bg-gray-700 px-4 text-white"
            />

            {/* Option 2: Pick from library */}
            <TouchableOpacity
              onPress={pickVideo}
              className="mb-4 h-14 items-center justify-center rounded-xl bg-gray-600">
              <Text className="font-semibold text-white">Choose from Library</Text>
            </TouchableOpacity>

            {/* Cancel / Save URL */}
            <View className="flex-row justify-between">
              <TouchableOpacity
                onPress={() => setVideoModalVisible(false)}
                className="mr-2 h-14 flex-1 items-center justify-center rounded-xl bg-gray-500">
                <Text className="font-semibold text-white">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (videoUrlInput.trim()) {
                    setWorkoutVideoUri(videoUrlInput.trim());
                    setVideoModalVisible(false);
                  } else {
                    Alert.alert('Error', 'Please enter a valid URL or pick/record a video.');
                  }
                }}
                className="ml-2 h-14 flex-1 items-center justify-center rounded-xl bg-red-500">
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
