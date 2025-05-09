import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import textStyle from '~/components/textStyle';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useContext, useEffect, useState } from 'react';
import Colors from '~/constants/colors';
import { AuthContext } from '~/context/AuthContext';

export default function TrainerHome({ navigation }: any) {

  const {logout} = useContext(AuthContext); // Access logout function from TrainerContext
  const [currentDate, setCurrentDate] = useState<string>('');
  const { clients, trainerDetails } = useContext(TrainerContext); // Access clients and trainerDetails from TrainerContext

  useEffect(() => {
    // Set the current date
    const date = new Date();
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    setCurrentDate(formattedDate);
  }, []);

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
            <Text style={textStyle(14, '400', Colors.whiteShade)}>{currentDate}</Text>
            <View style={{ flexDirection: 'row', gap: 5 }}>
              <TouchableOpacity
                onPress={() => console.log('Menu pressed')}
                style={{ padding: 5, backgroundColor: '#111214', borderRadius: 10 }}>
                <Ionicons name="notifications-outline" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => logout()}
                style={{ padding: 5, backgroundColor: '#111214', borderRadius: 10 }}>
                <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>
          </View>

          <View className="mt-4 flex-row items-center">
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('TrainerProfile');
              }}>
              <Image
                source={{
                  uri: trainerDetails?.profilePicture || 'https://via.placeholder.com/150',
                }}
                style={{ width: 40, height: 40, borderRadius: 10, marginRight: 8 }}
              />
            </TouchableOpacity>
            <View>
              <Text style={textStyle(18, '600', Colors.whiteShade)}>
                Hello, {trainerDetails?.trainerName || 'Trainer'}
              </Text>
              <Text style={textStyle(14, '200', Colors.whiteShade)}>
                {clients.length} Clients | Rating: {trainerDetails?.rating?.toFixed(1) || 'N/A'}
              </Text>
            </View>
          </View>
        </View>
      </View>
      <ScrollView className="mt-5 h-full flex-1 bg-black px-5">
        <Text style={textStyle(16, '600', Colors.whiteShade)}>Clients</Text>
        <FlatList
          className="w-full flex-1 gap-2"
          data={clients}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
              onPress={() => {
                navigation.navigate('ClientProfile', { clientId: item.id });
              }}>
              <View className="flex-row items-center gap-4">
                <View className="mr-3 h-24 w-24 rounded-xl bg-gray-300">
                  <Image
                    source={{ uri: item.profilePicture }}
                    className="h-full w-full rounded-xl"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xl font-bold text-white">{item.name}</Text>
                  <Text className="mt-1 text-sm text-gray-400">ID: {item.id}</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
