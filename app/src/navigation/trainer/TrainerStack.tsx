import { createStackNavigator } from '@react-navigation/stack';
import ClientProfileScreen from '~/screens/admin/pages/ClientProfileScreen';
import TrainerProfile from '~/screens/admin/pages/TrainerProfile';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import DietPlan from '~/screens/client/pages/DietPlan';
import WorkoutPlan from '~/screens/client/pages/WorkoutPlan';
import TrainerHome from '~/screens/trainer/pages/TrainerHome';

const Stack = createStackNavigator();

const TrainerStack = () => {
  return (
    <Stack.Navigator
      initialRouteName="TrainerHome"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="TrainerHome" component={TrainerHome} />
      <Stack.Screen name="WorkoutPlan" component={WorkoutPlan} />
      <Stack.Screen name="DietPlan" component={DietPlan} />
      <Stack.Screen name="AddMeal" component={AddMealScreen} initialParams={{ name: null }} />
      <Stack.Screen
        name="TrainerProfile"
        component={TrainerProfile}
        initialParams={{ trainerId: null }}
        options={{ headerShown: false }} // <-- Disable header here
      />
      <Stack.Screen
        name="ClientProfile"
        component={ClientProfileScreen}
        initialParams={{ trainerId: null }}
        options={{ headerShown: false }} // <-- Disable header here
      />
    </Stack.Navigator>
  );
};

export default TrainerStack;
