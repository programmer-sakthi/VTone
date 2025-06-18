import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addWorkoutPlan } from '~/api/trainer/AddWorkoutPlan';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { WorkoutPlanContext } from '~/navigation/trainer/ClientWorkoutPlanTabNavigation';

interface Exercise {
  workoutName: string;
}

const CreatePlan = ({ navigation, route }: any) => {
  const { clientId, selectedDate } = useContext(WorkoutPlanContext);
  const { fetchData } = useContext(TrainerContext);
  const [workoutPlanName, setWorkoutPlanName] = useState('');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');
  const [workoutPlanPicture, setWorkoutPlanPicture] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Generate arrays for hours (0-12) and minutes (0-55 in steps of 5)
  const hoursArray = Array.from({ length: 13 }, (_, i) => i.toString());
  const minutesArray = Array.from({ length: 12 }, (_, i) => (i * 5).toString());

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant permission to access your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setWorkoutPlanPicture(result.assets[0].uri);
    }
  };

  const handleAddExercises = () => {
    navigation.navigate('Add Exercise', {
      exercises,
      setExercises,
    });
  };

  const handleCreatePlan = async () => {
    if (!workoutPlanName.trim()) {
      Alert.alert('Error', 'Please enter a workout plan name');
      return;
    }

    if (hours === '0' && minutes === '0') {
      Alert.alert('Error', 'Please select a valid duration');
      return;
    }

    if (!workoutPlanPicture) {
      Alert.alert('Error', 'Please select a workout plan picture');
      return;
    }

    if (exercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    try {
      setIsCreating(true);
      const trainerId = await AsyncStorage.getItem('userId');
      if (!trainerId) {
        throw new Error('Trainer ID not found');
      }

      const workoutPlanId = `${trainerId}_${Date.now()}`;
      const currentDate = new Date().toLocaleDateString('en-GB');

      // Format the duration string
      const hoursInt = parseInt(hours);
      const minutesInt = parseInt(minutes);
      let durationString = '';
      if (hoursInt > 0) {
        durationString += `${hoursInt} hour${hoursInt > 1 ? 's' : ''}`;
      }
      if (minutesInt > 0) {
        if (durationString) durationString += ' ';
        durationString += `${minutesInt} minute${minutesInt > 1 ? 's' : ''}`;
      }

      const result = await addWorkoutPlan({
        workoutPlanId,
        workoutPlanName,
        trainerId,
        workoutPlanPicture,
        exercises,
        workoutPlanTime: durationString,
        date: currentDate,
      });

      if (result.success) {
        Alert.alert('Success', 'Workout Plan created successfully!', [
          {
            text: 'OK',
            onPress: async () => {
              try {
                setIsFetching(true);
                await fetchData();
              } catch (error) {
                console.error('Error fetching data:', error);
                Alert.alert('Error', 'Failed to refresh data. Please try again.');
              } finally {
                setIsFetching(false);
                navigation.replace('Edit Plan', {
                  plan: result.workoutPlan,
                  clientId: clientId || '',
                  selectedDate: selectedDate || new Date().toISOString().split('T')[0],
                });
              }
            },
          },
        ]);
      } else {
        throw new Error(result.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {isFetching && (
        <View className="absolute inset-0 z-50 flex items-center justify-center bg-black/70">
          <View className="rounded-2xl bg-gray-800 p-6">
            <ActivityIndicator size="large" color="#ef4444" />
            <Text className="mt-2 text-center text-white">Updating data...</Text>
          </View>
        </View>
      )}
      {/* <View className="mb-4 h-4 rounded-b-4xl bg-header_bg px-4" /> */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled">
          <Text className="mb-1 text-xl font-semibold text-white">Enter Plan Name</Text>
          <TextInput
            placeholder="eg: Full Body Workout"
            placeholderTextColor="#A1A1AA"
            value={workoutPlanName}
            onChangeText={setWorkoutPlanName}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          <Text className="mb-1 text-xl font-semibold text-white">Plan Duration</Text>
          <View className="mb-6 flex-row items-center space-x-4">
            <View className="flex-1 rounded-3xl bg-gray-800">
              <Picker
                selectedValue={hours}
                onValueChange={(value) => setHours(value)}
                dropdownIconColor="white"
                style={{ color: 'white' }}>
                {hoursArray.map((hour) => (
                  <Picker.Item
                    key={hour}
                    label={`${hour} hour${hour === '1' ? '' : 's'}`}
                    value={hour}
                    color={Platform.OS === 'ios' ? 'white' : undefined}
                  />
                ))}
              </Picker>
            </View>
            <View className="flex-1 rounded-3xl bg-gray-800">
              <Picker
                selectedValue={minutes}
                onValueChange={(value) => setMinutes(value)}
                dropdownIconColor="white"
                style={{ color: 'white' }}>
                {minutesArray.map((minute) => (
                  <Picker.Item
                    key={minute}
                    label={`${minute} min`}
                    value={minute}
                    color={Platform.OS === 'ios' ? 'white' : undefined}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <TouchableOpacity
            onPress={pickImage}
            className="mb-6 h-48 items-center justify-center rounded-3xl bg-gray-800">
            {workoutPlanPicture ? (
              <Image
                source={{ uri: workoutPlanPicture }}
                className="h-full w-full rounded-3xl"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center">
                <Ionicons name="image-outline" size={48} color="white" />
                <Text className="mt-2 text-white">Select Plan Picture</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text className="mb-1 text-xl font-semibold text-white">
            Exercises ({exercises.length})
          </Text>
          <View className="mb-6 rounded-3xl bg-gray-800 p-4">
            {exercises.map((exercise, index) => (
              <View key={index} className="mb-2 rounded-xl bg-gray-700 p-4">
                <Text className="text-white">{exercise.workoutName}</Text>
              </View>
            ))}
            <TouchableOpacity
              onPress={handleAddExercises}
              className="mt-2 items-center justify-center rounded-xl bg-gray-700 p-4">
              <Text className="text-xl font-semibold text-red-500">
                {exercises.length > 0 ? 'Add More Exercises' : 'Add Exercise +'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleCreatePlan}
            disabled={isCreating}
            className={`mt-6 h-14 items-center justify-center rounded-xl ${isCreating ? 'bg-gray-500' : 'bg-red-500'}`}>
            <Text className="text-xl font-bold text-white">
              {isCreating ? 'Creating Plan...' : 'Create Plan'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CreatePlan;
