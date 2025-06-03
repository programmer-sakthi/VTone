import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, deleteUser, createUserWithEmailAndPassword } from 'firebase/auth';
import { useEffect, useState, useContext } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View, Modal, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { unMapTrainerToClient } from '~/api/admin/unMapTrainerToClient';
import { db } from '~/firebase/firebaseConfig';
import { AdminContext } from '~/navigation/admin/AdminStack';
import Colors from '~/constants/colors';
import tw from 'twrnc';
import { Client, handleFetchClient } from '~/api/admin/fetchClient';
import { handleTrainerFetch, Trainer } from '~/api/admin/fetchTrainer';

const DEFAULT_PROFILE_IMAGE = 'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg';

export default function TrainerProfile({ navigation }: { navigation: any }) {
  const route = useRoute();
  const { trainerId } = route.params as { trainerId: string };
  const { trainers, clients: allClients, fetchData } = useContext(AdminContext);

  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [clients, setClientsList] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  // UI state for modals and edits
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [updating, setUpdating] = useState(false);
  const [removingClientId, setRemovingClientId] = useState<string | null>(null);

  const {setClients, setTrainers} = useContext(AdminContext);

  // Load trainer and clients from context
  useEffect(() => {
    setLoading(true);
    const foundTrainer = trainers.find((t:Trainer) => t.id === trainerId);
    if (foundTrainer) {
      setTrainer(foundTrainer);
      setEditEmail(foundTrainer.email || '');
      setEditPhone(foundTrainer.phone || '');
    }
    // Filter clients assigned to this trainer
    const filteredClients = allClients.filter((c:Client) => c.trainerId === trainerId);
    setClientsList(filteredClients);
    setLoading(false);
  }, [trainerId, trainers, allClients]);

  // Update trainer email/password
  const handleUpdateAccountDetails = async () => {
    if (!trainer) return;
    setUpdating(true);
    try {
      const auth = getAuth();
      const oldEmail = trainer.email || '';
      const oldPassword = trainer.password || '';
      const newEmail = editEmail || oldEmail;
      const newPassword = editPassword || oldPassword;

      // Only update Auth if email or password changed
      if ((editEmail && editEmail !== oldEmail) || (editPassword && editPassword !== oldPassword)) {
        // 1. Sign in as the trainer
        await signInWithEmailAndPassword(auth, oldEmail, oldPassword);

        // 2. Delete the existing user from authentication
        if (auth.currentUser) {
          await deleteUser(auth.currentUser);
        }

      await signInWithEmailAndPassword(auth, process.env.adminEmail, process.env.admin_password);


        // 3. Create a new user with the new email and password
        await createUserWithEmailAndPassword(auth, newEmail, newPassword);
      }

      // 4. Update the Firestore document with new credentials
      const trainerRef = doc(db, 'Trainers', trainer.id);
      await updateDoc(trainerRef, {
        email: newEmail,
        password: newPassword,
      });

      setTrainer((prev) =>
        prev ? { ...prev, email: newEmail, password: newPassword } : prev
      );
      setAccountModalVisible(false);
      setEditPassword('');
      Alert.alert('Success', 'Account details updated!');
      // Fetch latest data for both clients and trainers
      fetchData && fetchData(handleFetchClient, setClients);
      fetchData && fetchData(handleTrainerFetch, setTrainers);
    } catch (error) {
      console.error('Error updating trainer account:', error);
      Alert.alert('Error', 'Failed to update account details.');
    } finally {
      setUpdating(false);
    }
  };

  // Update trainer phone
  const handleUpdatePhone = async () => {
    if (!trainer) return;
    if (!editPhone || editPhone.length !== 10 || isNaN(Number(editPhone))) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number.');
      return;
    }
    setUpdating(true);
    try {
      const trainerRef = doc(db, 'Trainers', trainer.id);
      await updateDoc(trainerRef, { phone: editPhone });
      setTrainer((prev) => (prev ? { ...prev, phone: editPhone } : prev));
      setPhoneModalVisible(false);
      Alert.alert('Success', 'Phone number updated!');
      fetchData && fetchData();
    } catch (error) {
      console.error('Error updating phone:', error);
      Alert.alert('Error', 'Failed to update phone number.');
    } finally {
      setUpdating(false);
    }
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
              className="absolute left-4 h-10 w-10 items-center justify-center rounded-lg bg-black/30"
              onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-bold text-white">Trainer Profile</Text>
          </View>

          <View className="mt-6 items-center">
            <Image source={{ uri: trainer.profilePicture || DEFAULT_PROFILE_IMAGE }} className="h-36 w-36 rounded-3xl" />
            <Text className="mt-2 text-xl font-bold text-white">{trainer.name}</Text>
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
        <View style={tw`bg-gray-90 rounded-4xl p-4 mx-4 mb-4`}>
          <View style={tw`flex-row justify-between mb-1`}>
            <Text style={tw`text-white`}>Email:</Text>
            <Text style={tw`text-white`}>{trainer.email || '-'}</Text>
          </View>
        </View>

        {/* Phone Number Section */}
        <View style={tw`flex-row justify-between items-center mb-2 px-4`}>
          <Text style={tw`text-lg font-semibold text-white`}>Phone Number</Text>
          <TouchableOpacity onPress={() => setPhoneModalVisible(true)}>
            <Ionicons name="pencil" size={20} color={Colors.whiteShade} />
          </TouchableOpacity>
        </View>
        <View style={tw`bg-gray-90 rounded-4xl p-4 mx-4 mb-4`}>
          <Text style={tw`text-white text-lg`}>{trainer.phone || '-'}</Text>
        </View>

        {/* Clients List */}
        <Text style={tw`text-lg font-semibold text-white px-4 mt-4`}>Clients ({clients.length})</Text>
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
                disabled={removingClientId === item.id}
              >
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
              value={editEmail}
              onChangeText={setEditEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <Text style={tw`text-white mb-1`}>Password</Text>
            <TextInput
              style={tw`bg-gray-800 text-white rounded-lg px-3 py-2 mb-2`}
              value={editPassword}
              onChangeText={setEditPassword}
              secureTextEntry
              placeholder="Leave blank to keep unchanged"
            />
            <TouchableOpacity
              style={tw`bg-red-500 p-3 rounded-xl mt-2`}
              onPress={handleUpdateAccountDetails}
              disabled={updating}
            >
              <Text style={tw`text-white text-center font-semibold`}>
                {updating ? 'Updating...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Phone Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={phoneModalVisible}
        onRequestClose={() => setPhoneModalVisible(false)}>
        <View style={tw`flex-1 justify-end`}>
          <View style={tw`bg-[#1D1E24] rounded-t-3xl p-4`}>
            <View style={tw`flex-row justify-between items-center mb-4`}>
              <Text style={tw`text-lg font-semibold text-white`}>Edit Phone Number</Text>
              <TouchableOpacity onPress={() => setPhoneModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={tw`bg-gray-800 text-white rounded-lg px-3 py-2 mb-2`}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
              maxLength={10}
            />
            <TouchableOpacity
              style={tw`bg-red-500 p-3 rounded-xl mt-2`}
              onPress={handleUpdatePhone}
              disabled={updating}
            >
              <Text style={tw`text-white text-center font-semibold`}>
                {updating ? 'Updating...' : 'Save Phone'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
