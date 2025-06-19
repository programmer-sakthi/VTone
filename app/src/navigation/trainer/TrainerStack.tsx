import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import React, { createContext, useEffect, useState } from 'react';
import { fetchClientsByTrainer } from '~/api/trainer/FetchClientCollection';
import { fetchAllDietPlans } from '~/api/trainer/FetchDietPlans';
import { fetchAllExercises } from '~/api/trainer/FetchExcercise';
import { fetchTrainerDetails } from '~/api/trainer/FetchTrainerDetails';
import { fetchAllWorkoutPlans } from '~/api/trainer/FetchWorkoutPlans';
import StartupScreen from '~/components/StartUpScreen';
import CustomHeader from '~/screens/admin/components/CustomStackHeader';
import AddDietPlan from '~/screens/trainer/pages/AddDietPlan';
import AddExerceses from '~/screens/trainer/pages/AddExerceses';
import AddWorkoutPlan from '~/screens/trainer/pages/AddWorkoutPlan';
import AssignPlan from '~/screens/trainer/pages/AssignPlan';
import AddNewExercises from '~/screens/trainer/pages/assignplan/AddNewExercise';
import CreatePlan from '~/screens/trainer/pages/assignplan/CreatePlan';
import EditPlan from '~/screens/trainer/pages/assignplan/EditPlan';
import ClientProfile from '~/screens/trainer/pages/ClientProfile';
import CreateWorkout from '~/screens/trainer/pages/CreateWorkout';
import DietPlanDetails from '~/screens/trainer/pages/DietPlanDetails';
import WorkoutScreen from '~/screens/trainer/pages/EditWorkout';
import ExerciseDetails from '~/screens/trainer/pages/ExerciseDetails';
import TrainerHome from '~/screens/trainer/pages/TrainerHome';
import TrainerProfileEdit from '~/screens/trainer/pages/TrainerProfileEdit';
import WorkoutDetails from '~/screens/trainer/pages/WorkoutDetails';
import WorkoutPlans from '~/screens/trainer/pages/WorkoutPlans';
import ClientWorkoutTabNavigation from './ClientWorkoutPlanTabNavigation';
import ExercisesTabNavigation from './ExercisesTabNavigation';
import TrainerDietTabNavigation from './TrainerDietTabNavigation';
import TrainerWorkoutTabNavigation from './TrainerWorkoutTabNavigation';

// Define the Client interface
interface WeightProgressEntry {
  date: string;
  weight: number;
}

interface ExerciseSet {
  reps: string;
  weight: string;
}

interface Exercise {
  workoutName: string;
  sets: ExerciseSet[];
}

interface WorkoutPlanIdEntry {
  date: string;
  workoutPlanId: string;
  exercises?: Exercise[];
}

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
  workoutPlanId?: string;
  dietPlanId?: string;
  weightProgress?: WeightProgressEntry[];
  dailyCalories?: number | null;
  workoutPlanIdList?: WorkoutPlanIdEntry[];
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

// Define the WorkoutData interface
interface WorkoutData {
  workoutId: string;
  workoutName: string;
  description: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  workoutPicture: string;
  workoutVideo: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}

// Define the WorkoutPlan interface
interface WorkoutPlan {
  workoutPlanId: string;
  workoutPlanName: string;
  workoutPlanPicture: string;
  workoutPlanTime: string;
  date: string;
  trainerId: string;
  exercises: {
    workoutName: string;
  }[];
  lastEditor: string;
}

// Define the DietPlan interface
interface DietPlan {
  dietPlanId: string;
  dietPlanName: string;
  dietPlanPicture: string;
  dietFileUrl: string;
  trainerId: string;
  lastEditor: string;
}

// Define the navigation param list type
type TrainerStackParamList = {
  TrainerHome: undefined;
  WorkoutPlan: undefined;
  'Diet Plan': undefined;
  EditPlanScreen: undefined;
  Exercise: { exerciseData: any };
  'Add Exercise': { exerciseData: any };
  CreateWorkout: undefined;
  'Workout Details': { plan: any };
  'Edit Workout Plan': { plan: any };
  'Edit Workout': { plan: any };
  'All Exercise': undefined;
  ExerciseDetails: undefined;
  'Edit Plan': {
    plan: any;
    clientId: string;
    selectedDate: string;
    existingExercises?: {
      workoutName: string;
      sets: {
        reps: string;
        weight: string;
      }[];
    }[];
    isCurrentPlan: boolean;
  };
  'DietPlan Details': { plan: any };
  'Edit Diet Plan': { plan: any };
  'Assign Plan': { plan: any };
  'My Profile': { trainerId: string | null };
  ClientProfile: { trainerId: string | null };
  'Workout Plan': { clientId: string | null };
  'Client Workout Plan': { clientId: string | null };
};

export const TrainerContext = createContext<{
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  trainerDetails: TrainerDetails | null;
  setTrainerDetails: React.Dispatch<React.SetStateAction<TrainerDetails | null>>;
  workoutData: WorkoutData[];
  setWorkoutData: React.Dispatch<React.SetStateAction<WorkoutData[]>>;
  workoutPlans: WorkoutPlan[];
  setWorkoutPlans: React.Dispatch<React.SetStateAction<WorkoutPlan[]>>;
  dietPlans: DietPlan[];
  setDietPlans: React.Dispatch<React.SetStateAction<DietPlan[]>>;
  fetchData: () => Promise<void>;
}>({
  clients: [],
  setClients: () => {},
  trainerDetails: null,
  setTrainerDetails: () => {},
  workoutData: [],
  setWorkoutData: () => {},
  workoutPlans: [],
  setWorkoutPlans: () => {},
  dietPlans: [],
  setDietPlans: () => {},
  fetchData: async () => {},
});

const Stack = createStackNavigator<TrainerStackParamList>();

const TrainerStack = () => {
  const [clients, setClients] = useState<Client[]>([]); // Explicitly define the type of clients
  const [trainerDetails, setTrainerDetails] = useState<TrainerDetails | null>(null); // Trainer details state
  const [workoutData, setWorkoutData] = useState<WorkoutData[]>([]); // Workout data state
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]); // Workout plans state
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]); // Diet plans state
  const [loading, setLoading] = useState(true);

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

      // Fetch all workouts
      const fetchedWorkouts = await fetchAllExercises();
      if (fetchedWorkouts.success) {
        setWorkoutData(fetchedWorkouts.data || []);
      } else {
        console.error('Error fetching workouts:', fetchedWorkouts.message);
      }

      // Fetch all workout plans
      const fetchedWorkoutPlans = await fetchAllWorkoutPlans();
      if (fetchedWorkoutPlans.success) {
        setWorkoutPlans((fetchedWorkoutPlans.data as WorkoutPlan[]) || []);
      } else {
        console.error('Error fetching workout plans:', fetchedWorkoutPlans.message);
      }

      // Fetch all diet plans
      const fetchedDietPlans = await fetchAllDietPlans();
      if (fetchedDietPlans.success) {
        setDietPlans((fetchedDietPlans.data as DietPlan[]) || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <StartupScreen />;
  }

  return (
    <TrainerContext.Provider
      value={{
        clients,
        setClients,
        trainerDetails,
        setTrainerDetails,
        workoutData,
        setWorkoutData,
        workoutPlans,
        setWorkoutPlans,
        dietPlans,
        setDietPlans,
        fetchData,
      }}>
      <Stack.Navigator
        initialRouteName="TrainerHome"
        screenOptions={({ route }) => ({
          header: () => <CustomHeader title={route.name} />,
        })}>
        <Stack.Screen name="TrainerHome" component={TrainerHome} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutPlan" component={TrainerWorkoutTabNavigation} />
        <Stack.Screen name="Diet Plan" component={TrainerDietTabNavigation} />
        <Stack.Screen name="EditPlanScreen" component={WorkoutScreen} />
        <Stack.Screen
          name="Exercise"
          component={AddExerceses}
          initialParams={{ exerciseData: null }}
        />
        <Stack.Screen
          name="Add Exercise"
          component={AddNewExercises}
          initialParams={{ exerciseData: null }}
        />
        <Stack.Screen name="CreateWorkout" component={CreateWorkout} />
        {/* <Stack.Screen name="Notification" component={NotificationScreen} /> */}
        <Stack.Screen
          name="Workout Details"
          component={WorkoutDetails}
          initialParams={{ plan: null }}
        />
        <Stack.Screen
          name="Edit Workout Plan"
          component={AddWorkoutPlan}
          initialParams={{ plan: null }}
        />
        <Stack.Screen name="Edit Workout" component={CreatePlan} initialParams={{ plan: null }} />
        <Stack.Screen name="All Exercise" component={ExercisesTabNavigation} />
        <Stack.Screen name="ExerciseDetails" component={ExerciseDetails} />
        <Stack.Screen
          name="Edit Plan"
          component={EditPlan}
          initialParams={{ plan: null }}
          options={{
            title: 'Edit Workout Plan',
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="DietPlan Details"
          component={DietPlanDetails}
          initialParams={{ plan: null }}
        />
        <Stack.Screen
          name="Edit Diet Plan"
          component={AddDietPlan}
          initialParams={{ plan: null }}
        />
        <Stack.Screen name="Assign Plan" component={AssignPlan} initialParams={{ plan: null }} />
        <Stack.Screen
          name="My Profile"
          component={TrainerProfileEdit}
          options={{ headerShown: false }}
          initialParams={{ trainerId: null }}
        />
        <Stack.Screen
          name="ClientProfile"
          component={ClientProfile}
          initialParams={{ trainerId: null }}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Workout Plan"
          component={WorkoutPlans}
          initialParams={{ clientId: null }}
        />
        <Stack.Screen
          name="Client Workout Plan"
          component={ClientWorkoutTabNavigation}
          initialParams={{ clientId: null }}
        />
      </Stack.Navigator>
    </TrainerContext.Provider>
  );
};

export default TrainerStack;
