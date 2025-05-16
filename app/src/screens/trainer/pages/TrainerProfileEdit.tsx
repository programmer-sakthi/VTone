import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Image,
  StatusBar,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Colors from '~/constants/colors';
import { editTrainer } from '~/api/trainer/EditTrainer';
import { AuthContext } from '~/context/AuthContext';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

const TrainerProfileEdit = ({ navigation, route }: any) => {
  const { trainerDetails } = route.params;
  const { logout } = useContext(AuthContext);
  const {fetchData} = useContext(TrainerContext);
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

      const result = await editTrainer(trainerDetails.trainerId, updatedTrainerDetails);
      if (result.success) {
        Alert.alert('Success', 'Trainer details updated successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
        fetchData();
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

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Do you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <StatusBar barStyle="light-content" backgroundColor="black" />
      
      {/* Fixed Header */}
      <View className="px-4 py-4 bg-black border-b border-gray-800 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-white">Edit Profile</Text>
        <View style={{ width: 32 }} />
      </View>
      
      <ScrollView 
        className="flex-1" 
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Picture */}
        <View className="items-center mt-6 mb-8">
          <View className="rounded-full overflow-hidden border-2 border-red-500 p-1">
            <Image
              source={{
                uri: profilePicture || 'https://randomuser.me/api/portraits/men/3.jpg',
              }}
              className="h-32 w-32 rounded-full"
            />
          </View>
          <TouchableOpacity 
            className="mt-4 bg-gray-800 px-4 py-2 rounded-full" 
            onPress={pickImage}
          >
            <Text className="text-base font-semibold text-red-500">Change Picture</Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View className="mb-4">
          <Text className="mb-2 text-base font-bold text-white">Name</Text>
          <TextInput
            value={trainerName}
            onChangeText={setTrainerName}
            placeholder="Enter your name"
            placeholderTextColor="#999"
            className="mb-4 h-12 rounded-lg bg-gray-800 px-4 text-white"
          />
        </View>

        <View className="mb-4">
          <Text className="mb-2 text-base font-bold text-white">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            className="mb-4 h-12 rounded-lg bg-gray-800 px-4 text-white"
          />
        </View>

        <View className="mb-8">
          <Text className="mb-2 text-base font-bold text-white">Phone</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            className="h-12 rounded-lg bg-gray-800 px-4 text-white"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={isUploading}
          className={`h-14 items-center justify-center rounded-lg ${
            isUploading ? 'bg-gray-500' : 'bg-red-500'
          } mb-8`}>
          <Text className="text-lg font-bold text-white">
            {isUploading ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          className="h-14 items-center justify-center rounded-lg bg-gray-800 mb-8 flex-row"
        >
          <Ionicons name="alert-circle-outline" size={22} color="#ef4444" style={{ marginRight: 8 }} />
          <Text className="text-lg font-bold text-red-500">Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TrainerProfileEdit;