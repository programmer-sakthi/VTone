import { useEffect, useState } from 'react';
import { FlatList, Image, Pressable, Text, View, ActivityIndicator } from 'react-native';
import BottomSheet from '../components/BottomSheet';
import { AntDesign, Entypo } from '@expo/vector-icons';
import { handleTrainerFetch } from '~/api/admin/fetchTrainer';

interface Trainer {
  id: string;
  name: string;
  rating: number;
  activeClients: number;
  image?: string;
}

const ManageTrainer = ({ navigation }: any) => {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [isSheetVisible, setSheetVisible] = useState<boolean>(false);
  const [trainerId, setTrainerId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const fetchedTrainers = await handleTrainerFetch();
        setTrainers(fetchedTrainers);
      } catch (error) {
        console.error('Error fetching trainers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrainers();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#111214]">
        <ActivityIndicator size="large" color="#FD5555" />
      </View>
    );
  }

  return (
    <View className="relative flex-1 items-center justify-center bg-[#111214]">
      <Text className="absolute left-3 top-2 text-lg font-bold text-white">Trainers</Text>
      <FlatList
        className="w-full flex-1 gap-2 p-5"
        data={trainers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
            onPress={() => {
              setSheetVisible(true);
              setTrainerId(item.id);
            }}>
            <View className="flex-row items-center gap-4">
              <View className="mr-3 h-24 w-24 rounded-xl bg-gray-300">
                <Image
                  source={{
                    uri: item.image || 'https://picsum.photos/200',
                  }}
                  className="h-full w-full rounded-xl"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-white">{item.name}</Text>
                <View className="flex-row items-center">
                  <View className="mr-2 flex-row items-center">
                    <AntDesign name="star" size={16} color="yellow" />
                    <Text className="ml-2 text-lg font-bold text-gray-400">
                      {item.rating.toPrecision(2)}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Entypo name="user" size={14} color="#dd5639" />
                    <Text className="ml-2 text-lg font-bold text-gray-400">
                      {item.activeClients} Active Clients
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Pressable>
        )}
      />
      {isSheetVisible && (
        <BottomSheet
          navigation={navigation}
          isVisible={isSheetVisible}
          onClose={() => setSheetVisible(false)}
          trainerId={trainerId}
        />
      )}
    </View>
  );
};

export default ManageTrainer;
