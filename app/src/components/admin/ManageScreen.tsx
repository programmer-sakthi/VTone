import { AntDesign } from '@expo/vector-icons';
import { FlatList, Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const TrainersScreen = () => {
  const trainers = [
    {
      id: '1',
      name: 'Lucy',
      rating: 4.7,
      activeClients: 12,
      image: 'https://randomuser.me/api/portraits/women/2.jpg',
    },
    {
      id: '2',
      name: 'Lucy',
      rating: 4.7,
      activeClients: 12,
      image: 'https://randomuser.me/api/portraits/men/1.jpg',
    },
    {
      id: '3',
      name: 'Lucy',
      rating: 4.7,
      activeClients: 12,
      image: 'https://randomuser.me/api/portraits/women/12.jpg',
    },
    {
      id: '4',
      name: 'Lucy',
      rating: 4.7,
      activeClients: 12,
      image: 'https://randomuser.me/api/portraits/men/4.jpg',
    },
    {
      id: '5',
      name: 'Lucy',
      rating: 4.7,
      activeClients: 12,
      image: 'https://randomuser.me/api/portraits/women/4.jpg',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="px-4 py-2">
        <Text className="text-xl font-bold text-white">Trainers</Text>
      </View>
      <FlatList
        data={trainers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View className="mx-4 my-1 rounded-3xl bg-[#1D1E24]">
            <View className="flex-row items-center px-4 py-6">
              <Image source={{ uri: item.image }} className="mr-3 h-16 w-16 rounded-xl" />
              <View className="flex-1">
                <Text className="text-lg font-semibold text-white">{item.name}</Text>
                <View className="mt-1 flex-row items-center">
                  <AntDesign name="star" size={16} color="#FFD700" />
                  <Text className="mx-1 text-white">{item.rating}</Text>
                  <View className="ml-3 flex-row items-center">
                    {/* <View className="mr-1 h-2 w-2 rounded-full bg-gray-600" /> */}
                    <Text className="text-sm text-white">    👤 {item.activeClients} Active Clients</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default TrainersScreen;
