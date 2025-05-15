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
import { FileSearch, ImageUp } from 'lucide-react-native';
import DateInput from '../components/DateInput';
import ImageUploadBox from '../components/ImageUploadBox';
import SelectInput from '../components/SelectInput';
import { addWorkoutPlan } from '~/api/trainer/AddWorkoutPlan';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';
import { editWorkoutPlan } from '~/api/trainer/EditWorkoutPlan';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';


const AddWorkoutPlan = ({ navigation}: any) => {
  const {fetchData}=useContext(TrainerContext);
  const [workoutPlanName, setWorkoutPlanName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [timeDuration, setTimeDuration] = useState<number>(0);
  const [timeUnit, setTimeUnit] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(''); // State for the selected date
  const [exercises, setExercises] = useState<any[]>([]); // Array of exercises
  const [oldWorkoutPlanName, setOldName] = useState<string>('');
  
  const { plan } : any = useRoute().params;

  useEffect(() =>{
      if(plan){
      setWorkoutPlanName(plan.workoutPlanName);
      setSelectedImageUri(plan.workoutPlanPicture);
      setTimeDuration(plan.workoutPlanTime.split(' ')[0]);
      setTimeUnit(plan.workoutPlanTime.split(' ')[1]);
      setSelectedDate(plan.date);
      setExercises(plan.exercises);
      setOldName(plan.workoutPlanName);
    }
  },[plan]);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.assets && result.assets.length > 0) {
        setSelectedDocument(result.assets[0]);
        console.log('Selected file:', selectedDocument);
      }
    } catch (err) {
      console.log('File pick error:', err);
    }
  };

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

    if (!timeDuration || !timeUnit) {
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

    const workoutPlanData = {
      workoutPlanName,
      workoutPlanPicture: selectedImageUri,
      exercises, // Array of exercise references with sets and reps
      workoutPlanTime: `${timeDuration} ${timeUnit}`,
      date: selectedDate, // Add the selected date
      trainerId, // Add the trainer ID
    };

    try {
    let result;
    if (plan) {
      // Edit mode
      result = await editWorkoutPlan(workoutPlanData,oldWorkoutPlanName);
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
    }
  };


  const handleAddExercise = () => {
    navigation.navigate('Exercise', { exercises , setExercises });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {plan && <View className='mb-4 h-4 rounded-b-4xl bg-header_bg px-4'/>}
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
          <DateInput value={selectedDate} onChange={(date: string) => setSelectedDate(date)} /> {/* Pass the date to state */}
          <Text className="mb-1 text-xl font-semibold text-white">Minimum Time to Complete</Text>
          <View className="mb-6 flex-row items-center flex-1 gap-6 py-3">
            <TextInput
              placeholder="eg: 55"
              value={timeDuration.toString()}
              placeholderTextColor="#A1A1AA"
              onChangeText={(text) => setTimeDuration(parseInt(text))}
              className="h-16 rounded-3xl w-52 bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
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
          <TouchableOpacity
            className="mt-10 h-14 items-center justify-center rounded-xl bg-gray-500"
            onPress={handleAddExercise}>
            <Text className="text-xl font-bold text-white">{plan ? `Edit Exercises` :`Add Exercise +`} </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500"
            onPress={handleSaveWorkoutPlan}>
            <Text className="text-xl font-bold text-white">Save Plan</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddWorkoutPlan;
