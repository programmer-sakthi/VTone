import { createStackNavigator } from '@react-navigation/stack';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import ClientHome from '~/screens/client/pages/ClientHome';
import ClientProfileScreen from '~/screens/client/pages/ClientProfile';
import DietPlan from '~/screens/client/pages/DietPlan';
import WorkoutFlow from '~/screens/client/pages/WorkoutFlow';
import WorkoutPlan from '~/screens/client/pages/WorkoutPlan';

const Stack = createStackNavigator();

const ClientStack = () => {
  return (
      <Stack.Navigator 
      initialRouteName="ClientHome"
      screenOptions={{
        headerShown: false,
      }}
      >
      <Stack.Screen name="ClientHome" component={ClientHome} />
      <Stack.Screen name="WorkoutPlan" component={WorkoutPlan} />
      <Stack.Screen name="DietPlan" component={DietPlan} />
      <Stack.Screen name="AddMeal" component={AddMealScreen}  initialParams={{name:null}}/>
      <Stack.Screen name="WorkoutFlow" component={WorkoutFlow} />
      <Stack.Screen name="ClientProfile" component={ClientProfileScreen} />
      </Stack.Navigator>
  );
};

export default ClientStack;
