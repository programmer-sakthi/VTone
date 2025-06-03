import { useState, useContext } from 'react';
import {
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { handleFetchClient } from '~/api/admin/fetchClient';
import { handleTrainerFetch } from '~/api/admin/fetchTrainer';
import { mapTrainerToClient } from '~/api/admin/mapTrainerToClient';
import { AdminContext } from '~/navigation/admin/AdminStack';
import { doc, updateDoc } from "firebase/firestore";
import { db } from "~/firebase/firebaseConfig";

interface Client {
  id: string;
  name: string;
  phone: string;
  profilePicture?: string;
  trainerId?: string;
  trainerName?: string;
}

interface Trainer {
  id: string;
  name: string;
  profilePicture?: string;
}

interface AllocateTrainerModalProps {
  isVisible: boolean;
  onClose: () => void;
  trainerId: string | null;
}

const AllocateTrainerModal = ({ isVisible, onClose, trainerId }: AllocateTrainerModalProps) => {
  const { clients, trainers, fetchData, setTrainers, setClients } = useContext(AdminContext);
  const [allocating, setAllocating] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [existingTrainer, setExistingTrainer] = useState<Trainer | null>(null);
  const [successModal, setSuccessModal] = useState(false);

  // Handler for client allocation
  const handleAllocateClient = (client: Client) => {
    if (!trainerId) return;
    if (client.trainerId) {
      // Find existing trainer details
      const oldTrainer = trainers.find((t: Trainer) => t.id === client.trainerId);
      setExistingTrainer(oldTrainer || null);
      setSelectedClient(client);
      setShowConfirmModal(true);
    } else {
      // No trainer assigned, allocate directly
      allocate(client.id);
    }
  };

  // Confirm change of trainer
  const confirmChangeTrainer = async () => {
    if (!selectedClient || !trainerId) return;
    setShowConfirmModal(false);
    await allocate(selectedClient.id);
  };

  // Allocation logic
  const allocate = async (clientId: string) => {
    setAllocating(true);
    try {
      // Find the client object
      const client = clients.find((c:any) => c.id === clientId);
      let previousTrainerId: string | undefined = client?.trainerId;

      // If client already had a trainer, decrement their activeClients count
      if (previousTrainerId) {
        const prevTrainerRef = doc(db, "Trainers", previousTrainerId);
        await updateDoc(prevTrainerRef, {
          activeClients: (trainers.find((t:any) => t.id === previousTrainerId)?.activeClients || 1) - 1,
        });
      }

      // Assign new trainer to client
      await mapTrainerToClient(trainerId!, clientId);

      // Increment activeClients for the new trainer
      const newTrainerRef = doc(db, "Trainers", trainerId!);
      await updateDoc(newTrainerRef, {
        activeClients: (trainers.find((t:any) => t.id === trainerId)?.activeClients || 0) + 1,
      });

      await fetchData(handleFetchClient, setClients);
      await fetchData(handleTrainerFetch, setTrainers);
      setSuccessModal(true);
    } catch (error) {
      console.error('Error allocating client:', error);
      Alert.alert('Error', 'Failed to allocate client to trainer');
    } finally {
      setAllocating(false);
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-row items-center justify-between border-b border-gray-700 px-4 py-4">
          <Text className="text-xl font-bold text-white">Allocate Trainer</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-base text-[#FD5555]">Close</Text>
          </TouchableOpacity>
        </View>

        {clients.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-lg text-gray-400">No clients found</Text>
          </View>
        ) : (
          <FlatList
            data={clients}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="mx-4 my-1 rounded-3xl bg-[#1D1E24]"
                onPress={() => handleAllocateClient(item)}
              >
                <View className="flex-row items-center px-4 py-6">
                  <Image
                    source={{ uri: item.profilePicture || 'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg' }}
                    className="mr-3 h-16 w-16 rounded-xl"
                  />
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-white">{item.name}</Text>
                    <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                    <Text className="mt-1 text-sm text-gray-400">📞 {item.phone}</Text>
                    {item.trainerId && (
                      <Text className="mt-1 text-xs text-yellow-400">Already assigned</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          />
        )}

        {allocating && (
          <View className="absolute inset-0 items-center justify-center bg-black/50">
            <View className="rounded-md bg-[#333] px-6 py-4">
              <Text className="text-white">Allocating client...</Text>
            </View>
          </View>
        )}

        {/* Confirm Modal for changing trainer */}
        <Modal visible={showConfirmModal} transparent animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/80">
            <View className="bg-[#23232b] rounded-2xl p-6 w-11/12 items-center">
              <Text className="text-lg font-bold text-white mb-2 text-center">
                This client already has a trainer assigned.
              </Text>
              {existingTrainer && (
                <View className="items-center mb-4">
                  <Image
                    source={{ uri: existingTrainer.profilePicture || 'https://randomuser.me/api/portraits/men/3.jpg' }}
                    className="h-16 w-16 rounded-full mb-2"
                  />
                  <Text className="text-base text-white">{existingTrainer.name}</Text>
                </View>
              )}
              <Text className="text-base text-gray-300 mb-4 text-center">
                Do you want to change the trainer for this client?
              </Text>
              <View className="flex-row space-x-4">
                <TouchableOpacity
                  onPress={() => setShowConfirmModal(false)}
                  className="bg-gray-700 px-6 py-2 rounded-xl"
                >
                  <Text className="text-white font-bold">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmChangeTrainer}
                  className="bg-red-500 px-6 py-2 rounded-xl"
                >
                  <Text className="text-white font-bold">Change</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Success Modal */}
        <Modal visible={successModal} transparent animationType="fade">
          <View className="flex-1 justify-center items-center bg-black/80">
            <View className="bg-[#23232b] rounded-2xl p-6 w-11/12 items-center">
              <Text className="text-lg font-bold text-white mb-2 text-center">
                Client successfully allocated to trainer!
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSuccessModal(false);
                  onClose();
                }}
                className="bg-red-500 px-6 py-2 rounded-xl mt-4"
              >
                <Text className="text-white font-bold">OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};

export default AllocateTrainerModal;
