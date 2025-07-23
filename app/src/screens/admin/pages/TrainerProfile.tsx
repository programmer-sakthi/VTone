import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, updateDoc, increment } from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  deleteUser,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { useEffect, useState, useContext } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { unMapTrainerToClient } from '~/api/admin/unMapTrainerToClient';
import { db } from '~/firebase/firebaseConfig';
import { AdminContext } from '~/navigation/admin/AdminStack';
import Colors from '~/constants/colors';
import tw from 'twrnc';
import { Client, handleFetchClient } from '~/api/admin/fetchClient';
import { handleTrainerFetch, Trainer } from '~/api/admin/fetchTrainer';
import OtpPhoneUpdateModal from '~/components/common/OtpPhoneUpdateModal';

const DEFAULT_PROFILE_IMAGE =
  'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg';

export default function TrainerProfile({ navigation }: { navigation: any }) {
  const route = useRoute();
  const { trainerId } = route.params as { trainerId: string };
  const { trainers, clients: allClients, fetchData } = useContext(AdminContext);

  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [clients, setClientsList] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  // UI state for modals and edits
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [removingClientId, setRemovingClientId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(true); // eye button default true
  const [password, setPassword] = useState('123456'); // default password

  const { setClients, setTrainers } = useContext(AdminContext);

  // Add new state for OTP modal
  const [otpModalVisible, setOtpModalVisible] = useState(false);

  // Load trainer and clients from context
  useEffect(() => {
    setLoading(true);
    const foundTrainer = trainers.find((t: Trainer) => t.id === trainerId);
    if (foundTrainer) {
      setTrainer(foundTrainer);
    }
    // Filter clients assigned to this trainer
    const filteredClients = allClients.filter((c: Client) => c.trainerId === trainerId);
    setClientsList(filteredClients);
    setLoading(false);
  }, [trainerId, trainers, allClients]);

  // Update trainer email/password
  const handleUpdateAccountDetails = async () => {
    if (!trainer) return;
    setUpdating(true);
    try {
      const auth = getAuth();

      // Prepare new credentials
      const oldEmail = trainers.find((t: Trainer) => t.id === trainer.id)?.email || '';
      const newEmail = trainer.email?.trim() || oldEmail;
      const newPassword = password.trim();

      // Edge case: Validate email format
      if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        Alert.alert('Error', 'Please enter a valid email address.');
        setUpdating(false);
        return;
      }
      // Edge case: Validate password length
      if (!newPassword || newPassword.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters.');
        setUpdating(false);
        return;
      }

      // Create new user in Firebase Auth
      let userCredential;
      try {
        userCredential = await createUserWithEmailAndPassword(auth, newEmail, newPassword);
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
          Alert.alert('Error', 'This email is already in use.');
        } else {
          Alert.alert('Error', error.message || 'Failed to create user.');
        }
        setUpdating(false);
        return;
      }

      // Update Trainer collection only after successful Auth creation
      const trainerRef = doc(db, 'Trainers', trainer.id);
      await updateDoc(trainerRef, {
        email: newEmail,
        password: newPassword,
      });

      setTrainer((prev) => (prev ? { ...prev, email: newEmail, password: newPassword } : prev));
      setAccountModalVisible(false);
      Alert.alert('Success', 'Account details updated!');

      // Fetch latest data for both clients and trainers
      fetchData && fetchData(handleFetchClient, setClients);
      fetchData && fetchData(handleTrainerFetch, setTrainers);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update account details.');
      console.error('Error updating trainer account:', error);
    } finally {
      setUpdating(false);
    }
  };

  // Add new handler for phone update success
  const handlePhoneUpdateSuccess = (newPhone: string) => {
    setTrainer((prev) => (prev ? { ...prev, phone: newPhone } : prev));
    fetchData && fetchData();
  };

  // Remove client from trainer
  const handleRemoveClient = async (clientId: string) => {
    setRemovingClientId(clientId);
    try {
      // 1. Unmap client from trainer
      await unMapTrainerToClient(clientId);

      // 2. Decrement activeClients in trainer doc
      if (trainer) {
        const trainerRef = doc(db, 'Trainers', trainer.id);
        await updateDoc(trainerRef, {
          activeClients: increment(-1),
        });
      }

      setClientsList((prevClients) => prevClients.filter((client) => client.id !== clientId));
      // Refresh both clients and trainers in context
      fetchData && fetchData(handleFetchClient, setClients);
      fetchData && fetchData(handleTrainerFetch, setTrainers);
    } catch (error) {
      console.error('Error removing client:', error);
      Alert.alert('Error', 'Failed to remove client.');
    } finally {
      setRemovingClientId(null);
    }
  };

  if (loading || !trainer) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-body_bg">
        <ActivityIndicator size="large" color="#FD5555" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-body_bg">
      <ScrollView>
        <LinearGradient colors={['#FD555566', '#111214']} locations={[0.2, 0.9]}>
          <View className="relative flex-row items-center justify-center rounded-lg bg-gradient-to-r from-blue-800 to-gray-900 p-4">
            <TouchableOpacity
              className="absolute left-4 h-10 w-10 items-center justify-center rounded-xl bg-black/30"
              onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-white">Trainer Profile</Text>
          </View>

          <View className="mt-6 items-center">
            <Image
              source={{ uri: trainer.profilePicture || DEFAULT_PROFILE_IMAGE }}
              className="h-36 w-36 rounded-3xl"
            />
            <Text className="mt-2 text-xl font-bold text-white">{trainer.name}</Text>
            <Text className="mt-2 text-sm text-white">{trainerId}</Text>
            <View className="mt-1 flex-row items-center">
              <Text className="text-lg text-yellow-400">⭐</Text>
              <Text className="ml-1 text-lg text-gray-300">
                {trainer.rating?.toPrecision(2) || '0.0'} ratings
              </Text>
            </View>
            <Text className="mt-1 text-base text-gray-400">
              Active Clients: {trainer.activeClients}
            </Text>
          </View>
        </LinearGradient>

        {/* Account Details Section */}
        <View style={tw`flex-row justify-between items-center mt-6 mb-2 px-4`}>
          <Text style={tw`text-lg font-semibold text-white`}>Account Details</Text>
          <TouchableOpacity onPress={() => setAccountModalVisible(true)}>
            <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
          </TouchableOpacity>
        </View>
        <View className="mx-4 mb-4 rounded-2xl bg-gray-90 p-4">
          <View style={tw`flex-row justify-between mb-1`}>
            <Text style={tw`text-white font-semibold `}>Email:</Text>
            <Text style={tw`text-white font-bold`}>{trainer.email || '-'}</Text>
          </View>
        </View>

        {/* Phone Number Section */}
        <View style={tw`flex-row justify-between items-center mb-2 px-4`}>
          <Text style={tw`text-lg font-semibold text-white`}>Phone Number</Text>
          <TouchableOpacity onPress={() => setOtpModalVisible(true)}>
            <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
          </TouchableOpacity>
        </View>
        <View className="mx-4 mb-4 rounded-2xl bg-gray-90 p-4">
          <Text style={tw`text-white text-lg font-bold`}>{trainer.phone || '-'}</Text>
        </View>

        {/* Clients List */}
        <Text style={tw`text-lg font-semibold text-white px-4 mt-4`}>
          Clients 
        </Text>
        <FlatList
          data={clients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={tw`mx-4 mt-4 rounded-2xl bg-[#24262BB2] p-4 flex-row items-center`}>
              <Image
                source={{ uri: item.profilePicture || DEFAULT_PROFILE_IMAGE }}
                style={tw`h-16 w-16 rounded-2xl mr-4`}
              />
              <View style={tw`flex-1`}>
                <Text style={tw`text-lg font-bold text-white`}>{item.name}</Text>
                <View style={tw`flex-row items-center gap-4 mt-1`}>
                  <FontAwesome name="phone" size={16} color="#71FD55" />
                  <Text style={tw`text-base font-semibold text-white`}>{item.phone}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={tw`ml-2 p-2 rounded-full bg-red-500/20`}
                onPress={() => handleRemoveClient(item.id)}
                disabled={removingClientId === item.id}>
                {removingClientId === item.id ? (
                  <ActivityIndicator size="small" color="#FD5555" />
                ) : (
                  <Ionicons name="trash-outline" size={22} color="#FD5555" />
                )}
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        />
      </ScrollView>

      {/* Account Details Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={accountModalVisible}
        onRequestClose={() => setAccountModalVisible(false)}>
        <View style={tw`flex-1 justify-end`}>
          <View style={tw`bg-[#1D1E24] rounded-t-3xl p-4`}>
            <View style={tw`flex-row justify-between items-center mb-4`}>
              <Text style={tw`text-lg font-semibold text-white`}>Edit Account Details</Text>
              <TouchableOpacity onPress={() => setAccountModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>
            <Text style={tw`text-white mb-1`}>Email</Text>
            <TextInput
              style={tw`bg-gray-800 text-white rounded-lg px-3 py-2 mb-2`}
              value={trainer.email || ''}
              onChangeText={(text) =>
                setTrainer((prev) => (prev ? { ...prev, email: text } : prev))
              }
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={tw`text-white mb-1`}>Password</Text>
            <View style={tw`flex-row items-center`}>
              <TextInput
                style={tw`bg-gray-800 text-white rounded-lg px-3 py-2 mb-2 flex-1`}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={showPassword}
                placeholder="Default is 123456"
              />
              <TouchableOpacity
                style={tw`ml-2`}
                onPress={() => setShowPassword((prev) => !prev)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color={Colors.whiteShade}
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={tw`bg-red-500 p-3 rounded-xl mt-2`}
              onPress={handleUpdateAccountDetails}
              disabled={updating}>
              <Text style={tw`text-white text-center font-semibold`}>
                {updating ? 'Updating...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add the OTP Modal */}
      <OtpPhoneUpdateModal
        visible={otpModalVisible}
        onClose={() => setOtpModalVisible(false)}
        userId={trainer.id}
        initialPhone={trainer.phone || ''}
        collection="Trainers"
        userName={trainer.name}
        onSuccess={handlePhoneUpdateSuccess}
      />
    </SafeAreaView>
  );
}
