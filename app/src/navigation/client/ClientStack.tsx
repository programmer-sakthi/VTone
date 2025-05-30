import { createStackNavigator } from '@react-navigation/stack';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import ClientAchievements from '~/screens/client/pages/ClientAchievements';
import ClientHome from '~/screens/client/pages/ClientHome';
import ClientProfileScreen from '~/screens/client/pages/ClientProfile';
import ClientProgress from '~/screens/client/pages/ClientProgress';
import DietPlan from '~/screens/client/pages/DietPlan';
import HydrationTracker from '~/screens/client/pages/HydrationTracker';
import WorkoutFlow from '~/screens/client/pages/WorkoutFlow';
import WorkoutPlan from '~/screens/client/pages/WorkoutPlan';
import OnboardingNavigation from './OnboardingNavigation';

const Stack = createStackNavigator();

const ClientStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="ClientOnboarding"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="ClientHome" component={ClientHome} />
      <Stack.Screen name="WorkoutPlan" component={WorkoutPlan} />
      <Stack.Screen name="DietPlan" component={DietPlan} />
      <Stack.Screen name="AddMeal" component={AddMealScreen} initialParams={{ name: null }} />
      <Stack.Screen name="WorkoutFlow" component={WorkoutFlow} />
      <Stack.Screen name="ClientProfile" component={ClientProfileScreen} />
      <Stack.Screen name="ClientProgress" component={ClientProgress} />
      <Stack.Screen name="ClientAchievements" component={ClientAchievements} />
      <Stack.Screen name="HydrationTracker" component={HydrationTracker} />
      <Stack.Screen name="ClientOnboarding" component={OnboardingNavigation} />
    </Stack.Navigator>
  );
};

export default ClientStack;
