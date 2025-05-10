import React, { useState } from 'react';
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
} from 'react-native';
import { FileSearch, ImageUp } from 'lucide-react-native';
import DateInput from '../components/DateInput';
import ImageUploadBox from '../components/ImageUploadBox';
import SelectInput from '../components/SelectInput';

const AddWorkoutPlan = ({ navigation }: any) => {
  const [exerciseName, setExerciseName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [timeDuration, setTimeDuration] = useState<number>(0);
  const [timeUnit, setTimeUnit] = useState<string>('');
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

  const handeAddExercise = () => {
    const exerciseData = {
      exerciseName,
      selectedImageUri,
      selectedDocument,
      timeDuration,
      timeUnit,
    };
    navigation.navigate('Exercise', { exerciseData });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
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
            onChangeText={(text) => setExerciseName(text)}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          <Text className="mb-1 text-xl font-semibold text-white">Enter Date</Text>
          <DateInput />
          <Text className="mb-1 text-xl font-semibold text-white">Minimum Time to Complete</Text>
          <View className="mb-6 flex-row items-center flex-1 gap-6 py-3">
            <TextInput
              placeholder="eg: 55"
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
              <TouchableOpacity className="mt-10 h-14 items-center justify-center rounded-xl bg-gray-500"
              onPress={handeAddExercise}>
            <Text className="text-xl font-bold text-white">Add Exercise + </Text>
          </TouchableOpacity>
          <TouchableOpacity className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500">
            <Text className="text-xl font-bold text-white">Save Plan</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddWorkoutPlan;
