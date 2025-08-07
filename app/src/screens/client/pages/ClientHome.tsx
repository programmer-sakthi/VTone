import { Entypo } from '@expo/vector-icons';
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
import { fetchAssignedWorkouts } from '~/api/client/fetchAssignedWorkouts';
import { fetchClientDetails } from '~/api/client/fetchClientDetails';
import { fetchWorkoutPanDetails } from '~/api/client/fetchWorkoutPlan';
import ClientProgress from '~/components/ClientProgress';
import StartupScreen from '~/components/StartUpScreen';
import { AuthContext } from '~/context/AuthContext';
import { UserContext } from '~/context/ClientContext';
import WeightLossTracker from '../components/Progress/WeightLossTrackerWithDetails';
import { HydrationCard } from '~/components/HydrationCard';
import handleSendReminder from '~/components/handleSendReminder';
import { updateNotificationSent } from '~/api/client/updateNotificationSent';
import { fetchDietPlan } from '~/api/client/fetchDietPlan';
import DietPlan from './DietPlan';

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
      <View className="mt-4 flex flex-row items-center justify-between px-6">
        <Text className="text-3xl font-bold text-white">Vtone</Text>
      </View>

      <TouchableOpacity
        className="mt-4 flex flex-row items-center justify-between px-6"
        onPress={() => navigation.navigate('ClientProfile')}>
        <View className="flex flex-row items-center gap-4 space-x-4">
          <Image
            source={{
              uri: clientData?.profileImage || 'https://via.placeholder.com/150',
            }}
            className="h-16 w-16 rounded-2xl"
          />
          <View>
            <Text className="text-3xl font-semibold text-white">Hello, {clientData?.name}</Text>
            <Text className="text-lg text-gray-300">Meet your fitness partner</Text>
          </View>
        </View>
        <Text className="text-2xl text-white">
          <Entypo name="chevron-right" size={28} color="white" />
        </Text>
      </TouchableOpacity>
    </View>
  );
};
interface ClientFeeDetails {
  id: string;
  name: string;
  phone: string;
  profileImage: string;
  feeDetails: {
    plan:  'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
    lastFeeDate: string;
  };
}
interface DietPlan {
  
    fileUrl: string;
    dietPlanPicture:string;
  
}
const PLAN_DURATIONS = {
  monthly: 30,
  quarterly: 90,
  'half-yearly': 180,
  yearly: 365,
};
const calculateDaysRemaining = (lastFeeDate: string, planType: keyof typeof PLAN_DURATIONS) => {
    const lastDate = new Date(lastFeeDate);
    const durationInDays = PLAN_DURATIONS[planType];
    const dueDate = new Date(lastDate.getTime() + durationInDays * 24 * 60 * 60 * 1000);
    const today = new Date();
    const remainingDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return { remainingDays, dueDate };
  };

export default function ClientHome({ navigation }: any) {
  const { user, refreshUser, setUser, setWorkoutPlan, workoutPlan } = useContext(UserContext);
  const [clientData, setClientData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
   const [dietPlan, setDietPlan] = useState<DietPlan>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const clientId = await AsyncStorage.getItem('userId');
        if (!clientId) {
          setLoading(false);
          return;
        }

        const data = await fetchClientDetails(clientId);
        if (!data) {
          setLoading(false);
          return;
        }
        const dietPlanRes=await fetchDietPlan();
        const diet = {
            fileUrl: dietPlanRes.data.fileUrl,
    dietPlanPicture:dietPlanRes.data.dietPlanPicture
        }
        setDietPlan(diet);
        setUser(data);
        setClientData(data);
      
        const feeDetails: ClientFeeDetails = {
          id: data.id,
          name: data.name,
          phone: data.phone,
          profileImage: data.profileImage || "",
          feeDetails: data.feeDetails,
        };

        let feeDue = calculateDaysRemaining(feeDetails.feeDetails.lastFeeDate,feeDetails.feeDetails.plan);
        
        //if fee is o
        if(feeDue.remainingDays<1 ){
          
          navigation.navigate('FeesOverDue');
          
        }
        if(feeDue.remainingDays==1 && !data.notificationSent){ 
          
          handleSendReminder(feeDetails);
          updateNotificationSent(data.id,{notificationSent:true});
        }
        
        const today = getToday();
        const workoutData = await fetchAssignedWorkouts(clientId, today);

        if (workoutData?.workoutPlanId) {
          const fetchedPlan = await fetchWorkoutPanDetails(workoutData.workoutPlanId);
          setWorkoutPlan(fetchedPlan);
        } else {
          setWorkoutPlan(null);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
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

      <Text className="mt-6 pl-6 text-xl font-bold text-white">Workout Plan</Text>
      {workoutPlan ? (
        <>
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
      ) : (
        <Text className="mt-2 pl-6 text-lg text-gray-400">Workout plan is not assigned</Text>
      )}
      <View className="mt-2 px-6">
        <TouchableOpacity
          className="h-12 items-center justify-center rounded-xl bg-gray-700"
          onPress={() => navigation.navigate('ListWorkout')}>
          <Text className="text-lg font-bold text-white">View Workouts</Text>
        </TouchableOpacity>
      </View>

      <Text className="mt-6 pl-6 text-xl font-bold text-white">Diet Plan</Text>
      <Pressable className="relative mt-1 px-6" onPress={() => navigation.navigate('DietPlan')}>
        <Image
          source={{
            uri:dietPlan?.dietPlanPicture !=='' ? dietPlan?.dietPlanPicture : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsYN9s_Z2b8pjgQApssPA_IjiYZyW1pO1cGw&s',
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
        className="mx-6 mt-6"
        onPress={() => navigation.navigate('ClientProgress', { clientId: clientData?.id })}>
        <WeightLossTracker clientId={clientData?.id} />
      </Pressable>
      <Text className="mt-2 pl-6 text-xl font-bold text-white">Hydration</Text>
      <Pressable
        className="m-6"
        onPress={() => navigation.navigate('HydrationTracker', { clientId: clientData?.id })}>
          <HydrationCard navigation={navigation} />
      </Pressable>
    </ScrollView>
  );
}
