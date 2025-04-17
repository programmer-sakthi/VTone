import { FlatList, Image, Pressable, Text, View } from 'react-native';
import BottomSheet from '../components/BottomSheet';
import { useState } from 'react';
import { AntDesign, Entypo } from '@expo/vector-icons';

const trainers = [
  {
    id: 1,
    name: 'Pramoth',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 2,
    name: 'Pramoth',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 3,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 4,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 5,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 6,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 7,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 8,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 9,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 10,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: 11,
    name: 'Raj',
    rating: 4.5,
    clients: 8,
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
];
const ManageTrainer = ({ navigation }: any) => {
  const [isSheetVisible, setSheetVisible] = useState<boolean>(false);
  const [trainerId, setTrainerId] = useState<number | null>(null);
  return (
    <View className="relative flex-1 items-center justify-center bg-[#111214]">
      <Text className="absolute left-3 top-2 text-lg font-bold text-white">Trainers</Text>
      <FlatList
        className="w-full flex-1 gap-2 p-5"
        data={trainers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable
            className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
            onPress={() => {
              setSheetVisible(true);
              setTrainerId(item.id);
            }}>
            <View className="flex-row items-center gap-4">
              <View className="mr-3 h-24 w-24 rounded-xl bg-gray-300">
                <Image source={{ uri: item.image }} className="h-full w-full rounded-xl" />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-white">{item.name}</Text>
                <View className="flex-row items-center">
                  <View className="mr-2 flex-row items-center">
                    <AntDesign name="star" size={16} color="#71FD55" />
                    <Text className="ml-2 text-lg font-bold text-gray-400">{item.rating}</Text>
                  </View>
                  <View className="flex-row items-center">
                    <Entypo name="user" size={14} color="blue" />
                    <Text className="ml-2 text-lg font-bold text-gray-400">
                      {item.clients} Active Clients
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
