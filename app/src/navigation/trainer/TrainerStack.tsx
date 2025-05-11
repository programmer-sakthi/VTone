import React, { createContext, useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchClientsByTrainer } from '~/api/trainer/FetchClientCollection';
import { fetchTrainerDetails } from '~/api/trainer/FetchTrainerDetails';
import CustomHeader from '~/screens/admin/components/CustomStackHeader';
import ClientProfileScreen from '~/screens/admin/pages/ClientProfileScreen';
import TrainerProfile from '~/screens/admin/pages/TrainerProfile';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import WorkoutScreen from '~/screens/trainer/pages/EditWorkout';
import TrainerHome from '~/screens/trainer/pages/TrainerHome';
import { ActivityIndicator, View } from 'react-native';
import TrainerDietTabNavigation from './TrainerDietTabNavigation';
import TrainerWorkoutTabNavigation from './TrainerWorkoutTabNavigation';
import AddExerceses from '~/screens/trainer/pages/AddExerceses';
import CreateWorkout from '~/screens/trainer/pages/CreateWorkout';
import NotificationScreen from '~/screens/trainer/pages/Notification';

// Define the Client interface
interface Client {
  id: string;
  name: string;
  email: string;
  gender: string;
  height: number;
  phone: string;
  trainer: string;
  weight: number;
  profilePicture: string;
}

// Define the TrainerDetails interface
interface TrainerDetails {
  trainerId: string;
  trainerName: string;
  email: string;
  phone: string;
  rating: number;
  activeClients: number;
  profilePicture: string;

}

// Create a context for managing clients and trainer details
export const TrainerContext = createContext<{
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  trainerDetails: TrainerDetails | null;
  setTrainerDetails: React.Dispatch<React.SetStateAction<TrainerDetails | null>>;
}>({
  clients: [],
  setClients: () => {},
  trainerDetails: null,
  setTrainerDetails: () => {},
});

const Stack = createStackNavigator();

const TrainerStack = () => {
  const [clients, setClients] = useState<Client[]>([]); // Explicitly define the type of clients
  const [trainerDetails, setTrainerDetails] = useState<TrainerDetails | null>(null); // Trainer details state
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Retrieve trainer ID from AsyncStorage
        const trainerId = await AsyncStorage.getItem('userId');

        if (!trainerId) {
          console.error('Trainer ID not found in AsyncStorage');
          return;
        }

        // Fetch clients assigned to the trainer
        const fetchedClients = await fetchClientsByTrainer(trainerId);
        setClients(fetchedClients);

        // Fetch trainer details
        const fetchedTrainerDetails = await fetchTrainerDetails(trainerId);
        if (fetchedTrainerDetails) {
          setTrainerDetails(fetchedTrainerDetails);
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
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#111214' }}>
        <ActivityIndicator size="large" color="#FD5555" />
      </View>
    );
  }

  return (
    <TrainerContext.Provider value={{ clients, setClients, trainerDetails, setTrainerDetails }}>
      <Stack.Navigator
        initialRouteName="TrainerHome"
        screenOptions={({ route }) => ({
          header:() => <CustomHeader title={route.name} />,
        })}>
        <Stack.Screen name="TrainerHome" component={TrainerHome} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutPlan" component={TrainerWorkoutTabNavigation} />
        <Stack.Screen name="Diet Plan" component={TrainerDietTabNavigation} />
        <Stack.Screen name="EditPlanScreen" component={WorkoutScreen} />
        <Stack.Screen name="AddExcercise" component={AddMealScreen} initialParams={{ name: null }} />
        <Stack.Screen name="AddMeal" component={AddMealScreen} initialParams={{ name: null }} />
        <Stack.Screen name="Exercise" component={AddExerceses} initialParams={{exerciseData : null }} />
        <Stack.Screen
          name="CreateWorkout"
          component={CreateWorkout}
        />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen
          name="TrainerProfile"
          component={TrainerProfile}
          initialParams={{ trainerId: null }}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ClientProfile"
          component={ClientProfileScreen}
          initialParams={{ trainerId: null }}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </TrainerContext.Provider>
  );
};

export default TrainerStack;