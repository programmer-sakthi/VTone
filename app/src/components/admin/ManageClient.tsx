import { useEffect, useState } from 'react';
import { FlatList, Image, Text, View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { handleFetchClient } from '~/api/admin/fetchClient';

interface Client {
  id: string;
  name: string;
  phone: string;
  gender: string;
  weight: number;
  height: number;
  profilePicture?: string;
  trainerName?: string;
}

const ManageClient = ({ navigation }: any) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const fetchedClients = await handleFetchClient();
        setClients(fetchedClients);
      } catch (error) {
        console.error('Error fetching clients:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator size="large" color="#FD5555" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="px-4 py-2">
        <Text className="text-xl font-bold text-white">Clients</Text>
      </View>
      <FlatList
        data={clients}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('ClientProfile', {
                clientId: item.id,
                clientData: item,});
            }}
            className="mx-4 my-1 rounded-3xl bg-[#1D1E24]">
            <View className="flex-row items-center px-4 py-6">
              <Image
                source={{
                  uri: item?.profilePicture,
                }}
                className="mr-3 h-16 w-16 rounded-xl"
              />
              <View className="flex-1">
                <View>
                  <Text className="text-lg font-semibold text-white">{item.name}</Text>
                  <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                </View>
                <Text className="mt-1 text-sm text-gray-400">📞 {item.phone}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default ManageClient;