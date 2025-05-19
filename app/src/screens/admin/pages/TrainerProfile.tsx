import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchClientsByTrainer } from '~/api/admin/fetchClientsByTrainer';
import { unMapTrainerToClient } from '~/api/admin/unMapTrainerToClient';
import { db } from '~/firebase/firebaseConfig';

interface Trainer {
  id: string;
  name: string;
  rating: number;
  image?: string;
}

interface Client {
  id: string;
  name: string;
  phone: string;
  image?: string;
}

export default function TrainerProfile({ navigation }: { navigation: any }) {
  const route = useRoute();
  const { trainerId } = route.params as { trainerId: string };
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch trainer details
        const trainerRef = doc(db, 'Trainers', trainerId);
        const trainerDoc = await getDoc(trainerRef);
        if (trainerDoc.exists()) {
          const trainerData = trainerDoc.data();
          setTrainer({
            id: trainerDoc.id,
            name: trainerData.trainerName || '',
            rating: trainerData.rating || 0,
            image: trainerData.image || 'https://randomuser.me/api/portraits/women/44.jpg',
          });
        }

        // Fetch clients
        const fetchedClients = await fetchClientsByTrainer(trainerId);
        setClients(fetchedClients);
      } catch (error) {
        console.error('Error fetching trainer profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trainerId]);

  const handleRemoveClient = async (clientId: string) => {
    try {
      await unMapTrainerToClient(clientId);
      // Update the clients list by filtering out the removed client
      setClients((prevClients) => prevClients.filter((client) => client.id !== clientId));
    } catch (error) {
      console.error('Error removing client:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-body_bg">
        <ActivityIndicator size="large" color="#FD5555" />
      </SafeAreaView>
    );
  }

  if (!trainer) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-body_bg">
        <Text className="text-lg text-white">Trainer not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-body_bg">
      <FlatList
        ListHeaderComponent={
          <>
            <LinearGradient colors={['#FD555566', '#111214']} locations={[0.2, 0.9]}>
              <View className="flex-row items-center justify-between rounded-lg bg-gradient-to-r from-blue-800 to-gray-900 p-4">
                <TouchableOpacity
                  className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
                  onPress={() => navigation.goBack()}>
                  <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-white">Trainer Profile</Text>
                <TouchableOpacity
                  className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
                  onPress={() => console.log('Edit Profile')}>
                  <Ionicons name="ellipsis-vertical" size={24} color="white" />
                </TouchableOpacity>
              </View>

              <View className="mt-6 items-center">
                <Image source={{ uri: trainer.image }} className="h-36 w-36 rounded-3xl" />
                <Text className="mt-2 text-xl font-bold text-white">{trainer.name}</Text>
                <View className="mt-1 flex-row items-center">
                  <Text className="text-lg text-yellow-400">⭐</Text>
                  <Text className="ml-1 text-lg text-gray-300">
                    {trainer.rating.toPrecision(2)} ratings
                  </Text>
                </View>
              </View>
              <Text className="ml-4 mt-6 text-lg font-semibold text-white">
                Clients ({clients.length})
              </Text>
            </LinearGradient>
          </>
        }
        data={clients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="mx-4 mt-4 rounded-2xl bg-[#24262BB2] p-4">
            <View className="flex-row items-center ">
              <Image
                source={{ uri: item.image || 'https://randomuser.me/api/portraits/men/1.jpg' }}
                className="mr-4 h-24 w-24 rounded-3xl"
              />
              <View>
                <Text className="text-xl font-bold text-white">{item.name}</Text>
                <View className="mt-2 flex-row items-center gap-4">
                  <FontAwesome name="phone" size={18} color="#71FD55" />
                  <Text className="text-lg font-semibold text-white">{item.phone}</Text>
                </View>
              </View>
            </View>
            <View className="mt-4 h-px w-full bg-white" />
            <TouchableOpacity
              className="mt-4 h-12 rounded-xl bg-btn_red py-2"
              onPress={() => handleRemoveClient(item.id)}>
              <Text className="text-center font-bold text-white">Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
