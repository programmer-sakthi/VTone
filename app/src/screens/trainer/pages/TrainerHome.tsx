import {
  View,
  Text,
  Image,
  ScrollView,
  Dimensions,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { AntDesign, Entypo, Ionicons } from '@expo/vector-icons';
import textStyle from '~/components/textStyle';
import { AuthContext } from '~/context/AuthContext';
import { useContext } from 'react';
import Colors from '~/constants/colors';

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
];

export default function TrainerHome({ navigation }: any) {
  const { logout } = useContext(AuthContext);
  // const todayDate = useMemo(() => moment().format('DD-MM-YYYY'), []);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.black }}>
      <View style={{ height: 150, backgroundColor: Colors.background, justifyContent: 'center' }}>
        <View
          className="flex-1 flex-col p-4 pt-12"
          style={{
            backgroundColor: Colors.gray,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
          <View className="flex-row items-center justify-between">
            <Text style={textStyle(14, '400', Colors.whiteShade)}>Jan 12, 2025</Text>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              <TouchableOpacity
                onPress={() => console.log('Menu pressed')}
                style={{ padding: 5, backgroundColor: '#111214', borderRadius: 10 }}>
                <Ionicons
                  name="notifications-outline"
                  size={24}
                  color={Colors.whiteShade}
                  onPress={logout}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => console.log('Menu pressed')}
                style={{ padding: 5, backgroundColor: '#111214', borderRadius: 10 }}>
                <Ionicons
                  name="ellipsis-vertical"
                  size={24}
                  color={Colors.whiteShade}
                  onPress={logout}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View className="mt-4 flex-row items-center">
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TrainerProfile');
              }}>
              <Image
                source={{ uri: 'https://api.samplefaces.com/face?width=150&n=1' }}
                style={{ width: 40, height: 40, borderRadius: 10, marginRight: 8 }}
              />
            </TouchableOpacity>
            <View>
              <Text style={textStyle(18, '600', Colors.whiteShade)}>Hello, Adam</Text>
              <Text style={textStyle(14, '200', Colors.whiteShade)}>34 Clients 12 Trainers</Text>
            </View>
          </View>
        </View>
      </View>
      <ScrollView className="mt-5 h-full flex-1 bg-black px-5">
        <Text style={textStyle(16, '600', Colors.whiteShade)}>Dashboard</Text>
        <View className="mt-3 flex-row justify-between ">
          <View
            className="w-1/3 items-start rounded-xl  p-3"
            style={{ backgroundColor: Colors.darkbackground }}>
            <Text style={textStyle(20, '700', Colors.whiteShade)}>14</Text>
            <Text style={textStyle(14, '300', Colors.whiteShade)}>Workout Plan</Text>
          </View>
          <View
            className="ml-2 w-1/3 items-start rounded-xl p-3"
            style={{ backgroundColor: Colors.darkbackground }}>
            <Text style={textStyle(20, '700', Colors.whiteShade)}>20</Text>
            <Text style={textStyle(14, '300', Colors.whiteShade)}>Diet Plan</Text>
          </View>
        </View>
        <Text style={textStyle(16, '600', Colors.whiteShade)} className="mt-5">
          Clients
        </Text>
        <FlatList
          className="w-full flex-1 gap-2 "
          data={trainers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <Pressable
              className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
              onPress={() => {
                navigation.navigate('ClientProfile', { isTrainer: true });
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
      </ScrollView>
    </SafeAreaView>
  );
}
