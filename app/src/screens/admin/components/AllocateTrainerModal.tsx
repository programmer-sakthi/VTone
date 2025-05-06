import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { mapTrainerToClient } from '~/api/admin/mapTrainerToClient';

interface Client {
  id: string;
  name: string;
  phone: string;
  image?: string;
  trainer?: string;
}

interface AllocateTrainerModalProps {
  isVisible: boolean;
  onClose: () => void;
  trainerId: string | null;
}

const AllocateTrainerModal = ({ isVisible, onClose, trainerId }: AllocateTrainerModalProps) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);

  useEffect(() => {
    if (isVisible) fetchClients();
  }, [isVisible]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const fetchedClients = await handleFetchClient();
      const unassignedClients = fetchedClients.filter((client) => !client.trainer);
      setClients(unassignedClients);
    } catch (error) {
      console.error('Error fetching clients:', error);
      Alert.alert('Error', 'Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const handleAllocateClient = async (clientId: string) => {
    if (!trainerId) return;

    setAllocating(true);
    try {
      await mapTrainerToClient(trainerId, clientId);
      Alert.alert('Success', 'Client successfully allocated to trainer', [
        { text: 'OK', onPress: onClose },
      ]);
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

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#FD5555" />
          </View>
        ) : clients.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-lg text-gray-400">No unassigned clients found</Text>
          </View>
        ) : (
          <FlatList
            data={clients}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                className="mx-4 my-1 rounded-3xl bg-[#1D1E24]"
                onPress={() => handleAllocateClient(item.id)}
              >
                <View className="flex-row items-center px-4 py-6">
                  <Image
                    source={{ uri: item.image || 'https://picsum.photos/200' }}
                    className="mr-3 h-16 w-16 rounded-xl"
                  />
                  <View className="flex-1">
                    <Text className="text-lg font-semibold text-white">{item.name}</Text>
                    <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                    <Text className="mt-1 text-sm text-gray-400">📞 {item.phone}</Text>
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
      </SafeAreaView>
    </Modal>
  );
};

export default AllocateTrainerModal;
