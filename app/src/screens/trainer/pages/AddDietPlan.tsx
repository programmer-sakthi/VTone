import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { FileInput, FileSearch, ImageUp } from 'lucide-react-native';
import ImageUploadBox from '../components/ImageUploadBox';

const AddDietPlan = () => {
const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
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
            placeholder="Diet Plan - Client Name"
            placeholderTextColor="#A1A1AA"
            className="mb-6 h-16 rounded-3xl bg-gray-800 px-4 py-3 text-xl font-semibold text-white"
          />

          <Text className="mb-1 text-xl font-semibold text-white">Add Thumbnail</Text>
          <ImageUploadBox imageUri={selectedImageUri} setImageUri={setSelectedImageUri} />

          <Text className="mb-1 text-xl font-semibold text-white">Upload Diet File</Text>
          <TouchableOpacity className="flex-row items-center rounded-xl bg-gray-800 px-4 py-3"
            onPress={pickDocument}>
            <FileSearch size={24} color="#A1A1AA" />
            <Text className="ml-2 text-xl font-semibold text-gray-400">{ selectedDocument ? selectedDocument.name : 'Browse File'}</Text>
          </TouchableOpacity>
          <Text className="ml-1 mt-1 text-xs text-[#71717A]">
            Supported formats: JPEG, PNG, PDF
          </Text>

          <TouchableOpacity className="mt-10 h-14 items-center justify-center rounded-xl bg-red-500">
            <Text className="text-xl font-bold text-white">Save Plan</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddDietPlan;
