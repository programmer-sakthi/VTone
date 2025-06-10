import { AntDesign, Entypo, Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { fetchClientDetails } from '~/api/client/fetchClientDetails';
import { fetchTrainerByClientId } from '~/api/client/fetchTrainerByClientId';
import { updateClientDetails } from '~/api/client/updateClientDetails';
import { updateClientProfilePicture } from '~/api/client/updateClientProfilePicture';
import ClientDetailsModal from '../components/ClientDetailsModal';
import EditClientDetailsModal from '../components/EditClientDetailsModal';
import EditGoalsModal from '../components/EditGoalsModal';
import RateTrainerModal from '../components/RateTrainerModal';
import { AuthContext } from '~/context/AuthContext';

interface Trainer {
  id: string;
  name: string;
  rating: number;
  activeClients: number;
  image?: string;
  email: string;
  phone: string;
}

interface ClientDetails {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profileImage?: string | undefined;
  goals: {
    targetWeight: number;
    dailyCalories: number;
    macros: {
      carbs: number;
      fat: number;
      protein: number;
    };
  };
  accessories: string[];
}

const { width } = Dimensions.get('window');

const ProfileScreen = ({ navigation }: any) => {
  const [trainer, setTrainer] = React.useState<Trainer | null>(null);
  const [trainerLoading, setTrainerLoading] = React.useState<boolean>(true);
  const [clientDetails, setClientDetails] = React.useState<ClientDetails | null>(null);
  const [clientLoading, setClientLoading] = React.useState<boolean>(true);
  const [isRatingModalVisible, setIsRatingModalVisible] = React.useState(false);
  const [isDetailsModalVisible, setIsDetailsModalVisible] = React.useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = React.useState(false);
  const [isEditGoalsModalVisible, setIsEditGoalsModalVisible] = React.useState(false);
  const [clientId, setClientId] = React.useState<string>('');
  const [goalsSectionEnabled, setGoalsSectionEnabled] = React.useState(true);
  const [profileImage, setProfileImage] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const {logout} = useContext(AuthContext);
  const fetchData = async () => {
    try {
      setTrainerLoading(true);
      setClientLoading(true);
      const id = await AsyncStorage.getItem('userId');
      if (!id) {
        throw new Error('Client ID not found');
      }
      setClientId(id);
      const [trainerData, clientData] = await Promise.all([
        fetchTrainerByClientId(id),
        fetchClientDetails(id),
      ]);
      setTrainer(trainerData);
      setClientDetails(clientData);

      // Check if any required details are missing
      if (clientData && (!clientData.gender || !clientData.weight || !clientData.height)) {
        setIsDetailsModalVisible(true);
      }

      setProfileImage(clientData?.profileImage);
    } catch (e) {
      console.error('Error fetching data:', e);
    } finally {
      setTrainerLoading(false);
      setClientLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRatingSubmit = async (rating: number) => {
    await fetchData();
  };

  const handleContactTrainer = async () => {
    if (trainer?.phone) {
      try {
        await Linking.openURL(`tel:${trainer.phone}`);
      } catch (error) {
        console.error('Error opening phone dialer:', error);
      }
    }
  };

  const handleDetailsSubmit = async (details: {
    gender: string;
    weight: number;
    height: number;
  }) => {
    try {
      const clientId = await AsyncStorage.getItem('userId');
      if (!clientId) {
        throw new Error('Client ID not found');
      }
      await updateClientDetails(clientId, details);
      await fetchData(); // Refresh data after update
      setIsDetailsModalVisible(false);
    } catch (error) {
      console.error('Error updating client details:', error);
    }
  };

  const handleEditSubmit = async () => {
    await fetchData(); // Refresh data after update
  };

  const handleGoalsSubmit = async () => {
    await fetchData(); // Refresh data after update
  };

  const handleProfilePictureEdit = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Please allow access to your photo library to change profile picture.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        setIsUploading(true);
        try {
          // Upload image to Cloudinary
          const imageUrl = await updateClientProfilePicture(result.assets[0].uri, clientId);
          setProfileImage(imageUrl);

          // Update client details with new profile picture URL
          const id = await AsyncStorage.getItem('userId');
          if (id) {
            const currentClientData = await fetchClientDetails(id);
            if (currentClientData) {
              await updateClientDetails(clientId, {
                gender: currentClientData.gender,
                weight: currentClientData.weight,
                height: currentClientData.height,
                profileImage: imageUrl,
              });
              await fetchData(); // Refresh data to show updated profile picture
            }
          }
        } catch (error) {
          console.error('Error uploading profile picture:', error);
          Alert.alert('Error', 'Failed to upload profile picture. Please try again.');
        } finally {
          setIsUploading(false);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  if (clientLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#FD5555" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="relative">
          <Image
            source={{ uri: 'https://true-elevate.com/wp-content/uploads/2024/12/1.jpg' }}
            className="h-64 w-full rounded-b-3xl"
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.7)', 'transparent']}
            className="absolute h-52 w-full"
          />
          <TouchableOpacity
            className="absolute left-4 top-12 rounded-xl bg-gray-400/60 p-2"
            onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity className="absolute right-4 top-12 rounded-xl bg-gray-400/60 p-2">
            <MaterialIcons name="more-vert" size={24} color="white" />
          </TouchableOpacity>

          <View className="relative">
            <View
              className="h-36 w-36 overflow-hidden rounded-2xl border-4 border-black"
              style={{
                transform: [{ translateX: -66 }],
                position: 'absolute',
                left: '50%',
                bottom: -48,
              }}>
              <Image
                source={
                  profileImage
                    ? { uri: profileImage }
                    : {
                        uri: 'https://i0.wp.com/goldsgym.in/wp-content/uploads/2023/12/compress-strong-man-training-gym-min-scaled.jpg?fit=2560%2C1707&ssl=1',
                      }
                }
                className="h-full w-full"
                resizeMode="cover"
              />
              {isUploading && (
                <View className="absolute inset-0 items-center justify-center bg-black/50">
                  <ActivityIndicator size="large" color="#FD5555" />
                </View>
              )}
            </View>

            <TouchableOpacity
              className="absolute -bottom-10 left-1/2 h-10 w-10 items-center justify-center rounded-md bg-gray-400/60"
              style={{
                transform: [{ translateX: -20 }, { translateY: 20 }],
              }}
              onPress={handleProfilePictureEdit}>
              <MaterialIcons name="mode-edit-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="mt-16 items-center">
          <Text className="text-2xl font-semibold text-white">{clientDetails?.name}</Text>
        </View>

        <View className="mt-8 px-4">
          <Text className="mb-2 text-xl font-bold text-white">Personal Metrics</Text>
          <View className="rounded-4xl bg-gray-90/70 px-6 py-6">
            {[
              ['Phone', clientDetails?.phone || 'N/A'],
              ['Gender', clientDetails?.gender || 'N/A'],
              ['Weight', clientDetails?.weight ? `${clientDetails.weight} kg` : 'N/A'],
              ['Height', clientDetails?.height ? `${clientDetails.height} cm` : 'N/A'],
            ].map(([label, value], index, arr) => (
              <View key={label}>
                <View className="flex-row gap-4 py-4">
                  <Text className="text-lg font-bold text-white">{label}:</Text>
                  <Text className="text-lg font-semibold text-white">{value}</Text>
                </View>
                {index < arr.length - 1 && <View className="h-px bg-gray-400/40" />}
              </View>
            ))}
            <TouchableOpacity
              className="mt-4 items-center rounded-xl bg-red-500 py-3"
              onPress={() => setIsEditModalVisible(true)}>
              <Text className="text-lg font-semibold text-white">Edit Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="mt-8 px-4">
          <View className="mb-2 flex-row justify-between">
            <Text className="text-2xl font-bold text-white">Goals</Text>
            <TouchableOpacity onPress={() => setIsEditGoalsModalVisible(true)}>
              <Text className="mr-2 text-lg font-semibold text-gray-400">Edit Goals</Text>
            </TouchableOpacity>
          </View>
          <View className="rounded-4xl bg-gray-90/70 px-6 py-8">
            {goalsSectionEnabled ? (
              clientDetails?.goals &&
              (clientDetails.goals.targetWeight > 0 ||
                clientDetails.goals.dailyCalories > 0 ||
                clientDetails.goals.macros.carbs > 0 ||
                clientDetails.goals.macros.fat > 0 ||
                clientDetails.goals.macros.protein > 0) ? (
                <>
                  <View className="pb-3">
                    <Text className="text-lg font-medium text-gray-200">Weight</Text>
                    <Text className="mt-1 text-[35px] font-bold text-white">
                      {clientDetails?.goals.targetWeight || 0} kg
                    </Text>
                    <Text className="text-lg text-[#767676]">
                      {clientDetails?.goals.timeframe?.weeks
                        ? clientDetails.goals.targetWeight > clientDetails.weight
                          ? `Gain ${((clientDetails.goals.targetWeight - clientDetails.weight) / clientDetails.goals.timeframe.weeks).toFixed(2)} kg per week`
                          : `Lose ${((clientDetails.weight - clientDetails.goals.targetWeight) / clientDetails.goals.timeframe.weeks).toFixed(2)} kg per week`
                        : 'Set timeframe to see weekly progress'}
                    </Text>
                  </View>
                  <View className="my-3 h-px bg-gray-700" />
                  <View>
                    <Text className="text-lg font-medium text-gray-200">Daily Calories</Text>
                    <Text className="mt-1 text-[35px] font-bold text-white">
                      {clientDetails?.goals.dailyCalories || 0} kcal
                    </Text>
                    <Text className="text-lg text-[#767676]">
                      Carbs {clientDetails?.goals.macros.carbs || 0}g / Fat{' '}
                      {clientDetails?.goals.macros.fat || 0}g / Protein{' '}
                      {clientDetails?.goals.macros.protein || 0}g
                    </Text>
                  </View>
                </>
              ) : (
                <View className="items-center justify-center py-8">
                  <Text className="text-xl font-semibold text-gray-400">Goals not set yet</Text>
                  <Text className="mt-2 text-center text-gray-500">
                    Click on "Edit Goals" to set your fitness goals
                  </Text>
                  <TouchableOpacity
                    className="mt-4 items-center rounded-xl bg-red-500 px-6 py-3"
                    onPress={() => setIsEditGoalsModalVisible(true)}>
                    <Text className="text-lg font-semibold text-white">Set Goals</Text>
                  </TouchableOpacity>
                </View>
              )
            ) : (
              <View className="items-center justify-center py-8">
                <Text className="text-xl font-semibold text-gray-400">Goals section disabled</Text>
                <Text className="mt-2 text-center text-gray-500">
                  Please complete personal metrics to enable goals section
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* <View className="mt-8 px-4">
          <Text className="mb-2 text-2xl font-bold text-white">Accessories</Text>
          <View className="rounded-2xl bg-gray-90/70 px-4 py-6">
            {clientDetails?.accessories.map((accessory, index) => (
              <Text key={index} className="text-2xl font-semibold text-white">
                {accessory}
              </Text>
            ))}
          </View>
        </View> */}

        <View className="mb-6 mt-8 px-4">
          <Text className="mb-2 text-2xl font-bold text-white">Trainer Info</Text>
          <View className="rounded-2xl bg-gray-90/70 p-4">
            {trainerLoading ? (
              <View className="items-center justify-center py-8">
                <ActivityIndicator size="large" color="#FD5555" />
              </View>
            ) : trainer ? (
              <>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <Image
                      source={
                        trainer.image
                          ? { uri: trainer.image }
                          : require('~/constants/images/workout-bg.jpeg')
                      }
                      className="h-24 w-24 rounded-4xl"
                      resizeMode="cover"
                    />
                    <View>
                      <Text className="text-2xl font-semibold text-white">{trainer.name}</Text>
                      <View className="flex-row items-center">
                        <View className="mr-2 flex-row items-center">
                          <AntDesign name="star" size={16} color="yellow" />
                          <Text className="ml-2 text-lg font-bold text-gray-400">
                            {' '}
                            {trainer.rating.toFixed(1)}{' '}
                          </Text>
                        </View>
                        <View className="flex-row items-center">
                          <Entypo name="user" size={14} color="#dd5639" />
                          <Text className="ml-2 text-lg font-bold text-gray-400">
                            {trainer.activeClients} Active Clients
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  <View className="flex items-center rounded-xl bg-black/70 p-2">
                    <Ionicons name="chevron-down" size={20} color="white" />
                  </View>
                </View>
                <View className="my-4 h-px bg-gray-700" />
                <View className="flex-row justify-between">
                  <TouchableOpacity
                    className="mr-2 flex-1 items-center rounded-2xl bg-red-500 py-3"
                    onPress={handleContactTrainer}>
                    <Text className="text-xl font-semibold text-white">Contact Trainer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="ml-2 flex-1 items-center rounded-2xl py-3 bg-transparent border-2 border-white"
                    onPress={() => setIsRatingModalVisible(true)}>
                    <Text className="text-xl font-semibold text-white">Rate this Trainer</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View className="items-center justify-center py-8">
                <Text className="text-xl font-semibold text-gray-400">No trainer assigned yet</Text>
                <Text className="mt-2 text-center text-gray-500">
                  Please contact the admin to get assigned to a trainer
                </Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          className="mb-6 items-center rounded-2xl bg-red-500 py-4 mx-4"
          onPress={logout}>
            <Text className="text-xl font-bold text-white">
              Logout
            </Text>
          </TouchableOpacity>
      </ScrollView>

      {trainer && (
        <RateTrainerModal
          visible={isRatingModalVisible}
          onClose={() => setIsRatingModalVisible(false)}
          onSubmit={handleRatingSubmit}
          trainerName={trainer.name}
          trainerId={trainer.id}
        />
      )}

      <ClientDetailsModal
        visible={isDetailsModalVisible}
        onClose={() => setIsDetailsModalVisible(false)}
        onSubmit={handleDetailsSubmit}
      />

      {clientDetails && (
        <EditClientDetailsModal
          visible={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
          onSubmit={handleEditSubmit}
          clientId={clientId}
          initialData={{
            gender: clientDetails.gender || '',
            weight: clientDetails.weight || 0,
            height: clientDetails.height || 0,
          }}
          onGoalsSectionChange={(isEnabled) => {
            setGoalsSectionEnabled(isEnabled);
          }}
        />
      )}

      {clientDetails && (
        <EditGoalsModal
          visible={isEditGoalsModalVisible}
          onClose={() => setIsEditGoalsModalVisible(false)}
          onSubmit={handleGoalsSubmit}
          clientId={clientId}
          initialData={clientDetails.goals}
          currentWeight={clientDetails.weight}
        />
      )}
    </View>
  );
};

export default ProfileScreen;
