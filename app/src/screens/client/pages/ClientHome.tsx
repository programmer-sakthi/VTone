import { Entypo, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { fetchClientDetails } from '~/api/client/fetchClientDetails'; // Import the function
import ClientProgress from '~/components/ClientProgress';
import { AuthContext } from '~/context/AuthContext';

const screenWidth = Dimensions.get('window').width;

const weightData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      data: [70, 71, 69, 72, 71, 73],
      color: () => 'red',
      strokeWidth: 2,
    },
  ],
};

const Header = ({ navigation, clientData }: any) => {
  const { logout } = useContext(AuthContext);
  return (
    <View className="rounded-b-3xl bg-header_bg pb-8 pt-8">
      <View className="flex flex-row items-center justify-between px-6">
        <Text className="text-2xl font-bold text-white">Fitness</Text>
        <View className="flex flex-row items-center gap-4 space-x-4">
          <MaterialCommunityIcons
            name="bell-ring-outline"
            size={24}
            color="white"
            className="rounded-xl bg-gray-500 p-3"
          />
          <MaterialIcons
            name="edit-note"
            size={24}
            color="white"
            className="rounded-xl bg-gray-500 p-3"
            onPress={logout}
          />
        </View>
      </View>

      <TouchableOpacity
        className="mt-4 flex flex-row items-center justify-between px-6"
        onPress={() => navigation.navigate('ClientProfile')}>
        <View className="flex flex-row items-center gap-4 space-x-4">
          <Image
            source={{
              uri: clientData?.profileImage || 'https://via.placeholder.com/150', // Fallback image if profileImage is missing
            }}
            className="h-20 w-20 rounded-3xl"
          />
          <View>
            <Text className="text-lg font-semibold text-white">Hello, {clientData?.name}</Text>
            <Text className="text-gray-300">Your daily check-in</Text>
          </View>
        </View>
        <Text className="text-2xl text-white">
          <Entypo name="chevron-right" size={28} color="white" />
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default function ClientHome({ navigation }: any) {
  const [clientData, setClientData] = useState<any>(null); // Store client data in state

  useEffect(() => {
    const fetchData = async () => {
      try {
        const clientId = await AsyncStorage.getItem('userId');
        const data = await fetchClientDetails(clientId); // Replace with actual client ID
        setClientData(data); // Set the fetched data
      } catch (error) {
        console.error('Error fetching client details:', error);
      }
    };

    fetchData();
  }, []);

  if (!clientData) {
    return <Text>Loading...</Text>; // Show loading state while fetching data
  }

  return (
    <ScrollView className="h-full bg-black pt-6">
      <Header navigation={navigation} clientData={clientData} />

      <View className="mt-4 px-6">
        <ClientProgress />
      </View>

      <Pressable className="relative mt-6 px-6" onPress={() => navigation.navigate('WorkoutPlan')}>
        <Image
          source={{
            uri: 'https://sm.askmen.com/askmen_me/article/h/how-to-bui/how-to-build-the-best-weekly-workout-routine_crcb.jpg',
          }}
          className="h-80 w-full rounded-3xl"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
        />
        <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
          Chest & Triceps
        </Text>
      </Pressable>

      <Pressable className="relative mt-6 px-6" onPress={() => navigation.navigate('DietPlan')}>
        <Image
          source={{
            uri: 'https://www.beyond-nutrition.ae/wp-content/uploads/2023/03/meal-planning-notepad-food-assortment.jpg',
          }}
          className="h-80 w-full rounded-3xl"
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
        />
        <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
          Your Diet Plan
        </Text>
      </Pressable>

      <Pressable className="mx-6 mb-10 mt-6 rounded-3xl bg-[#24262B] p-4"
        onPress={() => navigation.navigate('ClientProgress')}>
        <Text className="text-lg font-bold text-white">Progress</Text>
        <View className="mt-2 flex flex-row items-center justify-between">
          <Text className="text-gray-300">Weight Loss</Text>
          <View className="flex flex-row space-x-2">
            <Text className="text-gray-400">Weekly</Text>
            <Text className="ml-2 font-bold text-red-500">Monthly</Text>
          </View>
        </View>

        <LineChart
          data={weightData}
          width={screenWidth - 68}
          height={200}
          chartConfig={{
            backgroundColor: 'white',
            backgroundGradientFrom: '#100c08',
            backgroundGradientTo: '#2100c08',
            decimalPlaces: 1,
            color: () => 'red',
            labelColor: () => 'white',
            style: { borderRadius: 10 },
          }}
          style={{ marginTop: 10, borderRadius: 10 }}
          bezier
        />
        <Text className="mt-2 text-center text-xs text-gray-400">May 2025</Text>
      </Pressable>
    </ScrollView>
  );
}
