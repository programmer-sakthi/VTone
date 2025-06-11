import React, { useContext, useEffect, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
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
import DateInput from '../components/DateInput';
import ImageUploadBox from '../components/ImageUploadBox';
import SelectInput from '../components/SelectInput';
import { addWorkoutPlan } from '~/api/trainer/AddWorkoutPlan';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';
import { editWorkoutPlan } from '~/api/trainer/EditWorkoutPlan';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

const AddWorkoutPlan = ({ navigation }: any) => {
  const { fetchData } = useContext(TrainerContext);
  const [workoutPlanName, setWorkoutPlanName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [timeDuration, setTimeDuration] = useState<string>('');
  const [timeUnit, setTimeUnit] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(''); // State for the selected date
  const [exercises, setExercises] = useState<any[]>([]); // Array of exercises
  const [saving, setSaving] = useState(false);
  const { plan }: any = useRoute().params;
  const [workoutPlanId, setWorkoutPlanId] = useState<string>(plan?.workoutPlanId || '');

  useEffect(() => {
    if (plan) {
      setWorkoutPlanName(plan.workoutPlanName);
      setSelectedImageUri(plan.workoutPlanPicture);
      setTimeDuration(plan.workoutPlanTime.split(' ')[0]);
      setTimeUnit(plan.workoutPlanTime.split(' ')[1]);
      setSelectedDate(plan.date);
      setExercises(plan.exercises);
      setWorkoutPlanId(plan.workoutPlanId);
    }
  }, [plan]);

  const handleSaveWorkoutPlan = async () => {
    if (!workoutPlanName.trim()) {
      Alert.alert('Error', 'Workout Plan Name is required.');
      return;
    }

    if (!selectedImageUri) {
      Alert.alert('Error', 'Please upload a workout plan thumbnail.');
      return;
    }

    if (exercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise.');
      return;
    }

    if (!timeDuration || isNaN(Number(timeDuration))) {
      Alert.alert('Error', 'Please specify the workout plan time.');
      return;
    }

    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date.');
      return;
    }

    const trainerId = await AsyncStorage.getItem('userId');
    if (!trainerId) {
      Alert.alert('Error', 'Trainer ID not found.');
      return;
    }

    let finalWorkoutPlanId = workoutPlanId;
    if (!plan) {
      const now = new Date();
      const formattedDate =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') +
        '_' +
        String(now.getHours()).padStart(2, '0') +
        String(now.getMinutes()).padStart(2, '0') +
        String(now.getSeconds()).padStart(2, '0');
      finalWorkoutPlanId = `${trainerId}_${formattedDate}`;
      setWorkoutPlanId(finalWorkoutPlanId);
    }

    const workoutPlanData = {
      workoutPlanId: finalWorkoutPlanId,
      workoutPlanName,
      workoutPlanPicture: selectedImageUri,
      exercises, // Array of exercise references with sets and reps
      workoutPlanTime: `${Number(timeDuration)} ${timeUnit}`,
      date: selectedDate, // Add the selected date
      trainerId: plan ? plan.trainerId : trainerId, // Add the trainer ID
    };

    setSaving(true);

    try {
      let result;
      if (plan) {
        // Edit mode
        result = await editWorkoutPlan(workoutPlanData);
      } else {
        // Add mode
        result = await addWorkoutPlan(workoutPlanData);
      }
      if (result.success) {
        Alert.alert('Success', result.message, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);

        fetchData();
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Error saving workout plan:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddExercise = () => {
    navigation.navigate('Exercise', { exercises, setExercises });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {plan && <View className="mb-4 h-4 rounded-b-4xl bg-header_bg px-4" />}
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
            onChangeText={(text) => setWorkoutPlanName(text)}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />
          <Text className="mb-1 text-xl font-semibold text-white">Enter Date</Text>
          <DateInput value={selectedDate} onChange={(date: string) => setSelectedDate(date)} />{' '}
          {/* Pass the date to state */}
          <Text className="mb-1 text-xl font-semibold text-white">Minimum Time to Complete</Text>
          <View className="mb-6 flex-1 flex-row items-center gap-6 py-3">
            <TextInput
              placeholder="eg: 55"
              value={timeDuration}
              placeholderTextColor="#A1A1AA"
              onChangeText={setTimeDuration}
              keyboardType="numeric"
              className="h-16 w-48 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
            />
            <SelectInput
              selectedValue={timeUnit}
              onChange={setTimeUnit}
              data={[
                { label: 'Minutes', value: 'minutes' },
                { label: 'Hours', value: 'hours' },
              ]}
            />
          </View>
          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />
          <View className="mb-6 rounded-3xl bg-gray-800 p-4">
            {exercises.map((exercise, index) => (
              <View key={index} className="mb-2 rounded-xl bg-gray-700 p-4">
                <Text className="text-white">{exercise.workoutName}</Text>
              </View>
            ))}
            <TouchableOpacity
              onPress={handleAddExercise}
              className="mt-2 items-center justify-center rounded-xl bg-gray-700 p-4">
              <Text className="text-xl font-semibold text-red-500">
                {exercises.length > 0 ? 'Add More Exercises' : 'Add Exercise +'}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500"
            onPress={handleSaveWorkoutPlan}
            disabled={saving}>
            <Text className="text-xl font-bold text-white">
              {saving ? 'Saving...' : 'Save Plan'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddWorkoutPlan;
