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
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';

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
      const client = clients.find((c: any) => c.id === clientId);
      let previousTrainerId: string | undefined = client?.trainerId;

      // If client already had a trainer, decrement their activeClients count
      if (previousTrainerId) {
        const prevTrainerRef = doc(db, 'Trainers', previousTrainerId);
        await updateDoc(prevTrainerRef, {
          activeClients:
            (trainers.find((t: any) => t.id === previousTrainerId)?.activeClients || 1) - 1,
        });
      }

      // Assign new trainer to client
      await mapTrainerToClient(trainerId!, clientId);

      // Increment activeClients for the new trainer
      const newTrainerRef = doc(db, 'Trainers', trainerId!);
      await updateDoc(newTrainerRef, {
        activeClients: (trainers.find((t: any) => t.id === trainerId)?.activeClients || 0) + 1,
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
      <SafeAreaView className="flex-1 w-full bg-black">
        <View className="flex-row items-center justify-between  p-5">
          <Text className="text-2xl font-bold text-white">Allocate Trainer</Text>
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
            className='w-full p-2'
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="mb-3 rounded-3xl bg-[#1D1E24]"
                onPress={() => handleAllocateClient(item)}>
                <View className="flex-row items-center p-4">
                  <Image
                    source={{
                      uri:
                        item.profilePicture ||
                        'https://res.cloudinary.com/defxi9pxp/image/upload/v1747158189/defaultprofile_lalunz.jpg',
                    }}
                    className="mr-3 h-20 w-20 rounded-xl"
                  />
                  <View className="flex gap-10 flex-row justify-a">
                    <View>
                      <Text className="text-lg font-semibold text-white">{item.name}</Text>
                      <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                      <Text className="mt-1 text-sm text-gray-400">📞 {item.phone}</Text>
                    </View>
                    <View className='items-center'>
                      {item.trainerId && (
                        <Text className="mt-1 text-sm text-yellow-400">Already assigned</Text>
                      )}
                    </View>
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
          <View className="flex-1 items-center justify-center bg-black/80">
            <View className="w-11/12 items-center rounded-2xl bg-[#23232b] p-6">
              <Text className="mb-2 text-center text-lg font-bold text-white">
                This client already has a trainer assigned.
              </Text>
              {existingTrainer && (
                <View className="mb-4 items-center">
                  <Image
                    source={{
                      uri:
                        existingTrainer.profilePicture ||
                        'https://randomuser.me/api/portraits/men/3.jpg',
                    }}
                    className="mb-2 h-16 w-16 rounded-full"
                  />
                  <Text className="text-base text-white">{existingTrainer.name}</Text>
                </View>
              )}
              <Text className="mb-4 text-center text-base text-gray-300">
                Do you want to change the trainer for this client?
              </Text>
              <View className="flex-row space-x-4">
                <TouchableOpacity
                  onPress={() => setShowConfirmModal(false)}
                  className="rounded-xl bg-gray-700 px-6 py-2">
                  <Text className="font-bold text-white">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmChangeTrainer}
                  className="rounded-xl bg-red-500 px-6 py-2">
                  <Text className="font-bold text-white">Change</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Success Modal */}
        <Modal visible={successModal} transparent animationType="fade">
          <View className="flex-1 items-center justify-center bg-black/80">
            <View className="w-11/12 items-center rounded-2xl bg-[#23232b] p-6">
              <Text className="mb-2 text-center text-lg font-bold text-white">
                Client successfully allocated to trainer!
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSuccessModal(false);
                  onClose();
                }}
                className="mt-4 rounded-xl bg-red-500 px-6 py-2">
                <Text className="font-bold text-white">OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
};

export default AllocateTrainerModal;
