
import { createStackNavigator } from '@react-navigation/stack';
import ClientHome from '~/screens/client/pages/ClientHome';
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
      </Stack.Navigator>
  );
};

export default ClientStack;
