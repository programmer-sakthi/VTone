import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { DietPlanProvider } from '~/context/DietPlanContext';
import { db } from '~/firebase/firebaseConfig';
import ListWorkout from '~/screens/client/components/Workouts/ListWorkout';
import SingleWorkoutFlow from '~/screens/client/components/Workouts/SingleWorkoutFlow';
import ClientAchievements from '~/screens/client/pages/ClientAchievements';
import ClientHome from '~/screens/client/pages/ClientHome';
import ClientLeaderboard from '~/screens/client/pages/ClientLeaderBoard';
import ClientProfileScreen from '~/screens/client/pages/ClientProfile';
import ClientProgress from '~/screens/client/pages/ClientProgress';
import DietPlan from '~/screens/client/pages/DietPlan';
import HydrationTracker from '~/screens/client/pages/HydrationTracker';
import RecipeDetails from '~/screens/client/pages/RecipeDetails';
import RecipeFoodSelectionScreen from '~/screens/client/pages/RecipeFoodSelectionScreen';
import WorkoutFlow from '~/screens/client/pages/WorkoutFlow';
import WorkoutPlan from '~/screens/client/pages/WorkoutPlan';
import AddMealTabNavigation from './AddMealTabNavigation';
import OnboardingNavigation from './OnboardingNavigation';
import FeesOverDue from '~/screens/client/pages/FeesOverDue';
const Stack = createStackNavigator();

const ClientStack = () => {
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) return;

        const clientRef = doc(db, 'Clients', userId);
        const clientDoc = await getDoc(clientRef);

        if (clientDoc.exists()) {
          const clientData = clientDoc.data();
          setInitialRoute(clientData.isOnboardingDone ? 'ClientHome' : 'ClientOnboarding');
        } else {
          setInitialRoute('ClientOnboarding');
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setInitialRoute('ClientOnboarding');
      }
    };

    checkOnboardingStatus();
  }, []);

  if (!initialRoute) return null;

  return (
    <DietPlanProvider>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="ClientHome" component={ClientHome} />
        <Stack.Screen name="FeesOverDue" component={FeesOverDue} />
        <Stack.Screen name="WorkoutPlan" component={WorkoutPlan} />
        <Stack.Screen name="DietPlan" component={DietPlan} />
        <Stack.Screen name="AddMeal" component={AddMealTabNavigation} initialParams={{ name: null }}/>
        <Stack.Screen name="WorkoutFlow" component={WorkoutFlow} />
        <Stack.Screen name="ClientProfile" component={ClientProfileScreen} />
        <Stack.Screen name="ClientProgress" component={ClientProgress} />
        <Stack.Screen name="ClientAchievements" component={ClientAchievements} />
        <Stack.Screen name="ClientLeaderboard" component={ClientLeaderboard} />
        <Stack.Screen name="HydrationTracker" component={HydrationTracker} />
        <Stack.Screen name="ClientOnboarding" component={OnboardingNavigation} />
        <Stack.Screen name="RecipeDetails" component={RecipeDetails} />
        <Stack.Screen name="ListWorkout" component={ListWorkout} />
        <Stack.Screen name="SingleWorkoutFlow" component={SingleWorkoutFlow} />
        <Stack.Screen name="RecipeFoodSelection" component={RecipeFoodSelectionScreen} />
      </Stack.Navigator>
    </DietPlanProvider>
  );
};

export default ClientStack;
