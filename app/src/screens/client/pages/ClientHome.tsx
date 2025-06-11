import { Entypo, Ionicons, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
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
import { fetchClientDetails } from '~/api/client/fetchClientDetails'; // Import the function
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import ClientProgress from '~/components/ClientProgress';
import StartupScreen from '~/components/StartUpScreen';
import { AuthContext } from '~/context/AuthContext';
import { UserContext } from '~/context/ClientContext';
import WeightLossTracker from '../components/Progress/WeightLossTrackerWithDetails';
import Colors from '~/constants/colors';
// import WeightLossTracker from '../components/WeightLossTracke';
const screenWidth = Dimensions.get('window').width;

const getToday = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
};

const Header = ({ navigation, clientData }: any) => {
  const { logout } = useContext(AuthContext);

  return (
    <View className="rounded-b-3xl bg-header_bg pb-8 pt-8">
      <View className="flex flex-row items-center justify-between px-6 mt-4">
        <Text className="text-3xl font-bold text-white">Vtone</Text>
        {/* <View className="flex flex-row items-center gap-4 space-x-4">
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
        </View> */}
        {/* <TouchableOpacity
          style={{ padding: 8 }}
          onPress={logout}
          className="rounded-xl bg-gray-500 p-3">
          <Ionicons name="log-out-outline" size={26} color={Colors.whiteShade} />
        </TouchableOpacity> */}
      </View>

      <TouchableOpacity
        className="mt-4 flex flex-row items-center justify-between px-6"
        onPress={() => navigation.navigate('ClientProfile')}>
        <View className="flex flex-row items-center gap-4 space-x-4">
          <Image
            source={{
              uri: clientData?.profileImage || 'https://via.placeholder.com/150', // Fallback image if profileImage is missing
            }}
            className="h-16 w-16 rounded-2xl"
          />
          <View>
            <Text className="text-3xl font-semibold text-white">Hello, {clientData?.name}</Text>
            <Text className="text-lg text-gray-300">Your daily check-in</Text>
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
  const { user, refreshUser, setUser, setWorkoutPlan, workoutPlan } = useContext(UserContext);
  const [clientData, setClientData] = useState<any>(null); // Store client data in state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const clientId = await AsyncStorage.getItem('userId');
        const data = await fetchClientDetails(clientId);
        setUser(data);
        setClientData(data);

        const today = getToday();
        const todayEntry = data.workoutPlanIdList?.find((e: any) => e.date === today);

        if (todayEntry) {
          const fetchedPlan = await fetchWorkoutPanDetails(todayEntry.workoutPlanId);
          setWorkoutPlan(fetchedPlan);
        } else {
          setWorkoutPlan(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <StartupScreen />;
  }

  return (
    <ScrollView className="h-full bg-black">
      <Header navigation={navigation} clientData={clientData} />

      <View className="mt-8 px-6">
        <ClientProgress navigation={navigation} />
      </View>

      {workoutPlan && (
        <>
          <Text className="mt-6 pl-6 text-xl font-bold text-white">Workout Plan</Text>
          <Pressable
            className="relative mt-1 px-6"
            onPress={() => navigation.navigate('WorkoutPlan')}>
            <Image
              source={{
                uri:
                  workoutPlan?.workoutPlanPicture ||
                  'https://sm.askmen.com/askmen_me/article/h/how-to-bui/how-to-build-the-best-weekly-workout-routine_crcb.jpg',
              }}
              className="h-64 w-full rounded-4xl"
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
            />
            <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
              {workoutPlan?.workoutPlanName || 'Chest & Triceps'}
            </Text>
          </Pressable>
        </>
      )}

      <Text className="mt-6 pl-6 text-xl font-bold text-white">Diet Plan</Text>
      <Pressable className="relative mt-1 px-6" onPress={() => navigation.navigate('DietPlan')}>
        <Image
          source={{
            uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsYN9s_Z2b8pjgQApssPA_IjiYZyW1pO1cGw&s',
          }}
          className="h-64 w-full rounded-4xl"
          resizeMode="cover"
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

      <Text className="mt-2 pl-6 text-xl font-bold text-white">Progress</Text>
      <Pressable
        className="mx-6 mt-1"
        onPress={() => navigation.navigate('ClientProgress', { clientId: clientData.id })}>
        <WeightLossTracker clientId={clientData.id} />
      </Pressable>
    </ScrollView>
  );
}
