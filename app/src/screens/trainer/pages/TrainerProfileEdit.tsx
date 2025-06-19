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
  Modal,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Colors from '~/constants/colors';
import { editTrainer } from '~/api/trainer/EditTrainer';
import { AuthContext } from '~/context/AuthContext';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { Pencil } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const TrainerProfileEdit = ({ navigation, route }: any) => {
  const { trainerDetails } = route.params;
  const { logout } = useContext(AuthContext);
  const { fetchData } = useContext(TrainerContext);
  const [trainerName, setTrainerName] = useState(trainerDetails?.trainerName || '');
  const [email, setEmail] = useState(trainerDetails?.email || '');
  const [phone, setPhone] = useState(trainerDetails?.phone || '');
  const [profilePicture, setProfilePicture] = useState(trainerDetails?.profilePicture || '');
  const [isUploading, setIsUploading] = useState(false);
  const [showContactAdminModal, setShowContactAdminModal] = useState(false);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        'Permission Denied',
        'You need to allow access to your photos to change the profile picture.'
      );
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
    if (!trainerName.trim()) {
      Alert.alert('Error', 'Name is required.');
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

  // Handler to show modal when email/phone is pressed
  const handleContactAdmin = () => {
    setShowContactAdminModal(true);
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <LinearGradient
        colors={['#FD555566', '#11121400']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{
          height: '40%', // corresponds to h-2/5
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
          paddingHorizontal: 16, // px-4
          paddingTop: 48, // pt-12
          paddingBottom: 16, // pb-4
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View className="mb-10 w-full flex-row items-center justify-between px-2">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className=" mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E] p-1">
            <Ionicons name="chevron-back" size={24} color={Colors.whiteShade} />
          </TouchableOpacity>
          <Text className=" text-3xl text-white">Profile</Text>
          <TouchableOpacity
            onPress={() => {}}
            className="mb-4 h-10 w-10 items-center justify-center rounded-xl "></TouchableOpacity>
        </View>
        <View className=" items-center justify-center overflow-hidden rounded-4xl p-[2px]">
          <TouchableOpacity onPress={pickImage} className="mb-1">
            <Image
              source={{
                uri: profilePicture || 'https://randomuser.me/api/portraits/men/3.jpg',
              }}
              className="border-1 h-40 w-40 rounded-3xl"
            />
          </TouchableOpacity>
          <View className=" flex-row items-center">
            <Text className="text-lg text-yellow-400">⭐</Text>
            <Text className="ml-1 text-lg text-gray-300">
              {trainerDetails.rating?.toPrecision(2) || '0.0'} ratings
            </Text>
          </View>
        </View>
      </LinearGradient>
      <ScrollView
        className="flex-1"
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}>
        <View className="mb-4">
          <Text className="mb-2 pl-2 text-base text-xl font-bold text-white">Name</Text>
          <TextInput
            value={trainerName}
            onChangeText={setTrainerName}
            placeholder="Enter your name"
            placeholderTextColor="#999"
            className="mb-4 h-14 rounded-2xl bg-gray-90 px-4 text-xl font-bold text-white"
          />
        </View>

        <View className="mb-4">
          <Text className="mb-2 pl-2 text-base text-xl font-bold text-white">Email</Text>
          <TouchableOpacity activeOpacity={1} onPress={handleContactAdmin}>
            <TextInput
              value={email}
              editable={false}
              selectTextOnFocus={false}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              className="mb-4 h-14 rounded-2xl bg-gray-90 px-4 text-xl font-bold text-white"
              pointerEvents="none"
            />
          </TouchableOpacity>
        </View>

        <View className="mb-8">
          <Text className="mb-2 pl-2 text-base text-xl font-bold text-white">Phone</Text>
          <TouchableOpacity activeOpacity={1} onPress={handleContactAdmin}>
            <TextInput
              value={phone}
              editable={false}
              selectTextOnFocus={false}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
              className="mb-4 h-14 rounded-2xl bg-gray-90 px-4 text-xl font-bold text-white"
              pointerEvents="none"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={isUploading}
          className={`h-14 items-center justify-center rounded-2xl ${
            isUploading ? 'bg-gray-500' : 'bg-red-500'
          } mb-8`}>
          <Text className="text-lg font-bold text-white">
            {isUploading ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleLogout}
          className="mb-8 h-14 flex-row items-center justify-center rounded-2xl bg-gray-800">
          <Ionicons
            name="alert-circle-outline"
            size={22}
            color="#ef4444"
            style={{ marginRight: 8 }}
          />
          <Text className="text-lg font-bold text-red-500">Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Contact Admin Modal */}
      <Modal
        visible={showContactAdminModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowContactAdminModal(false)}>
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.black + 'CC',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <View
            style={{
              backgroundColor: '#24262B',
              padding: 32,
              borderRadius: 16,
              alignItems: 'center',
              width: '85%',
            }}>
            <Text
              style={{
                color: '#fff',
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 16,
                textAlign: 'center',
              }}>
              To update your email or phone number, please contact admin.
            </Text>
            <TouchableOpacity
              onPress={() => setShowContactAdminModal(false)}
              style={{
                backgroundColor: Colors.primary,
                paddingVertical: 12,
                paddingHorizontal: 32,
                borderRadius: 8,
                marginTop: 8,
                width: '100%',
                alignItems: 'center',
              }}>
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default TrainerProfileEdit;
