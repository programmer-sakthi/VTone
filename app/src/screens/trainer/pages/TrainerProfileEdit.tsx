import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Colors from '~/constants/colors';
import { editTrainer } from '~/api/trainer/EditTrainer'; // Import the backend function

const TrainerProfileEdit = ({ navigation, route }: any) => {
  const { trainerDetails } = route.params; // Get trainer details from navigation params

  const [trainerName, setTrainerName] = useState(trainerDetails?.trainerName || '');
  const [email, setEmail] = useState(trainerDetails?.email || '');
  const [phone, setPhone] = useState(trainerDetails?.phone || '');
  const [profilePicture, setProfilePicture] = useState(trainerDetails?.profilePicture || '');
  const [isUploading, setIsUploading] = useState(false);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Denied', 'You need to allow access to your photos to change the profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfilePicture(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!trainerName.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    setIsUploading(true);

    try {
      const updatedTrainerDetails = {
        trainerName,
        email,
        phone,
        profilePicture,
      };

      const result = await editTrainer(trainerDetails.trainerId, updatedTrainerDetails); // Call the backend function
      if (result.success) {
        Alert.alert('Success', 'Trainer details updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Error updating trainer details:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="flex-row items-center justify-between mb-6">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-white">Edit Profile</Text>
          <View />
        </View>

        <View className="items-center mb-6">
          <Image
            source={{
              uri: profilePicture || 'https://randomuser.me/api/portraits/men/3.jpg',
            }}
            className="h-32 w-32 rounded-full"
          />
          <TouchableOpacity className="mt-4" onPress={pickImage}>
            <Text className="text-lg font-bold text-red-500">Change Picture</Text>
          </TouchableOpacity>
        </View>

        <Text className="mb-2 text-lg font-bold text-white">Name</Text>
        <TextInput
          value={trainerName}
          onChangeText={setTrainerName}
          placeholder="Enter your name"
          placeholderTextColor="#999"
          className="mb-4 h-12 rounded-lg bg-gray-800 px-4 text-white"
        />

        <Text className="mb-2 text-lg font-bold text-white">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          className="mb-4 h-12 rounded-lg bg-gray-800 px-4 text-white"
        />

        <Text className="mb-2 text-lg font-bold text-white">Phone</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="Enter your phone number"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
          className="mb-6 h-12 rounded-lg bg-gray-800 px-4 text-white"
        />

        <TouchableOpacity
          onPress={handleSave}
          disabled={isUploading}
          className={`h-12 items-center justify-center rounded-lg ${
            isUploading ? 'bg-gray-500' : 'bg-red-500'
          }`}>
          <Text className="text-lg font-bold text-white">
            {isUploading ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TrainerProfileEdit;