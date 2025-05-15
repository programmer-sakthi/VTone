import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { FileSearch } from 'lucide-react-native';
import ImageUploadBox from '../components/ImageUploadBox';
import { addDietPlan } from '~/api/trainer/AddDietPlan'; // Import the backend function
import AsyncStorage from '@react-native-async-storage/async-storage';

const AddDietPlan = ({ navigation, route }: any) => {
  const { plan }: any = route.params;
  const [dietPlanName, setDietPlanName] = useState<string>('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<{ uri: string; name: string } | null>(
    null
  );

  useEffect(() => {
    if (plan) {
      setDietPlanName(plan.dietPlanName);
      setSelectedImageUri(plan.dietPlanPicture);
      setSelectedDocument({ uri: plan.dietFileUrl, name: plan.dietFileUrl });
    }
  }, []);
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        // In newer versions of expo-document-picker, the result structure has changed
        // The file info is in the assets array
        const asset = result.assets[0];
        setSelectedDocument({ uri: asset.uri, name: asset.name || 'Unnamed File' });
        console.log('Selected file:', asset.name);
      } else {
        console.log('Document selection canceled');
      }
    } catch (err) {
      console.log('File pick error:', err);
    }
  };

  const handleAddDietPlan = async () => {
    if (!dietPlanName.trim()) {
      Alert.alert('Error', 'Diet Plan Name is required.');
      return;
    }

    if (!selectedImageUri) {
      Alert.alert('Error', 'Please upload a diet plan thumbnail.');
      return;
    }

    if (!selectedDocument) {
      Alert.alert('Error', 'Please upload a diet file.');
      return;
    }

    const trainerId = await AsyncStorage.getItem('userId');
    if (!trainerId) {
      Alert.alert('Error', 'Trainer ID not found.');
      return;
    }

    const dietPlan = {
      dietPlanName,
      dietPlanPicture: selectedImageUri,
      dietFileUrl: selectedDocument.uri,
      trainerId,
      lastEditor: trainerId,
    };

    try {
      const result = await addDietPlan(dietPlan); // Call the backend function
      if (result.success) {
        Alert.alert('Success', result.message, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Error saving diet plan:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      {plan && <View className="h-10 rounded-b-4xl bg-header_bg" />}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled">
          <Text className="mb-1 text-xl font-semibold text-white">Enter Plan Name</Text>
          <TextInput
            placeholder="Diet Plan - Client Name"
            placeholderTextColor="#A1A1AA"
            value={dietPlanName}
            onChangeText={setDietPlanName}
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          <Text className="mb-1 text-xl font-semibold text-white">Upload Diet File</Text>
          <TouchableOpacity
            className="flex-row items-center rounded-xl bg-gray-800 px-4 py-3"
            onPress={pickDocument}>
            <FileSearch size={24} color="#A1A1AA" />
            <Text className="ml-2 text-xl font-semibold text-gray-400">
              {selectedDocument ? selectedDocument.name : 'Browse File'}
            </Text>
          </TouchableOpacity>
          <Text className="ml-1 mt-1 text-xs text-[#71717A]">
            Supported formats: JPEG, PNG, PDF
          </Text>

          <TouchableOpacity
            className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500"
            onPress={handleAddDietPlan}>
            <Text className="text-xl font-bold text-white">Save Plan</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddDietPlan;
