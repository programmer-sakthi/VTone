import { createStackNavigator } from '@react-navigation/stack';
import AdminLoginScreen from '~/screens/auth/AdminLoginScreen';
import LoginScreen from '~/screens/auth/LoginScreen';

export type LoginStackParamList = {
  Login: undefined;
  AdminLogin: undefined;
};

const Stack = createStackNavigator();

const LoginStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
  </Stack.Navigator>
);

export default LoginStack;
