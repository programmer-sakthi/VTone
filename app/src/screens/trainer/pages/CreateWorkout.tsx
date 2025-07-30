import { Picker } from '@react-native-picker/picker';
import { useRoute } from '@react-navigation/native';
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
  ActivityIndicator
} from 'react-native';
import { handleAddExercise } from '~/api/trainer/AddExcercise';
import VideoPreviewer from '~/components/VideoPreviewer';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import ImageUploadBox from '../components/ImageUploadBox';
import { MUSCLE_OPTIONS } from '../utils/muscles';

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
      {/* Loader overlay while saving workout */}
      {loading && (
        <View style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 100,
        }}>
          <ActivityIndicator size="large" color="#FD5555" />
          <Text style={{ color: '#FD5555', marginTop: 16, fontWeight: 'bold', fontSize: 18 }}>
            Saving Workout...
          </Text>
        </View>
      )}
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
            className="mb-6 rounded-2xl bg-gray-90 px-4 py-4 text-base font-semibold text-white"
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
            className="mb-6 h-48 rounded-3xl bg-gray-90 px-4 py-4 text-base font-semibold text-white"
          />

          {/* Primary Muscle */}
          <Text className="mb-1 text-xl font-semibold text-white">Primary Muscle</Text>
          <View className="mb-6 flex-row items-center gap-4 ">
            <View className="flex-1 rounded-2xl bg-gray-90">
              <Picker
                selectedValue={primaryMuscle}
                onValueChange={(value) => setPrimaryMuscle(value)}
                style={{ flex: 1, borderRadius: 24, color: 'white' }}>
                <Picker.Item label="Select Primary Muscle" value="" />
                {MUSCLE_OPTIONS.map((muscle) => (
                  <Picker.Item key={muscle} label={muscle} value={muscle} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Secondary Muscle */}
          <Text className="mb-1 text-xl font-semibold text-white">Secondary Muscle</Text>
          <View className="mb-6 flex-row items-center gap-4 ">
            <View className="flex-1 rounded-2xl bg-gray-90">
              <Picker
                selectedValue={secondaryMuscle}
                onValueChange={(value) => setSecondaryMuscle(value)}
                style={{ flex: 1, borderRadius: 24, color: 'white' }}
                className="rounded-2xl bg-gray-90">
                <Picker.Item label="Select Secondary Muscle" value="" />
                {MUSCLE_OPTIONS.map((muscle) => (
                  <Picker.Item key={muscle} label={muscle} value={muscle} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Thumbnail Upload */}
          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          {/* Workout Video */}
          <Text className="mb-1 text-xl font-semibold text-white">Workout Video</Text>
          <TouchableOpacity
            className="mb-4 h-14 items-center justify-center rounded-xl bg-gray-90"
            onPress={() => setVideoModalVisible(true)}>
            <Text className="text-lg font-semibold text-white">
              {workoutVideoUri ? 'Change Video' : 'Add Video'}
            </Text>
          </TouchableOpacity>
          {workoutVideoUri && (
            <View className="mb-6 h-[400px] overflow-hidden rounded-xl bg-gray-90">
              <VideoPreviewer videoUrl={workoutVideoUri} />
            </View>
          )}

          {/* Exercise Type */}
          <Text className="mb-1 text-xl font-semibold text-white">Exercise Type</Text>
          <View className="mb-6 flex-row items-center gap-4 py-3">
            <View className="flex-1 rounded-2xl bg-gray-90">
              <Picker
                selectedValue={exerciseType}
                onValueChange={(value) => handleExerciseTypeChange(value)}
                style={{ flex: 1, borderRadius: 24, color: 'white' }}
                className="rounded-xl bg-gray-900">
                <Picker.Item label="Reps Only" value="reps" />
                <Picker.Item label="Reps and Weight" value="repsAndWeight" />
                <Picker.Item label="Time Based" value="time" />
              </Picker>
            </View>
          </View>

          {/* Units */}
          <Text className="mb-1 text-xl font-semibold text-white">Units</Text>
          {units.length > 0 && (
            <View className="flex-row flex-wrap items-center gap-6 py-3">
              {units.map((unit, idx) => (
                <View
                  key={idx}
                  className="flex-row items-center gap-2 rounded-xl bg-gray-90 px-4 py-3">
                  <Text className="text-lg font-semibold text-white">{unit}</Text>
                </View>
              ))}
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
