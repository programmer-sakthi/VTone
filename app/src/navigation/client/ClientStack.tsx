
import { createStackNavigator } from '@react-navigation/stack';
import ClientHome from '~/screens/client/pages/ClientHome';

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
      </Stack.Navigator>
  );
};

export default ClientStack;
