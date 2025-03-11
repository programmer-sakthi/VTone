import React, {useContext} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {AuthContext} from '../context/AuthContext';
import LoginScreen from '../screens/Auth/LoginScreen';
import AdminDashboard from '../screens/Admin/AdminDashboar';
import TrainerHome from '../screens/Trainer/TrainerHome';
import ClientHome from '../screens/Client/ClientHome';

export type RootStackParamList = {
  Login: undefined;
  AdminDashboard: undefined;
  TrainerHome: undefined;
  ClientHome: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AuthStackNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="Login"
      component={LoginScreen}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const AdminStackNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="AdminDashboard"
      component={AdminDashboard}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const TrainerStackNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="TrainerHome"
      component={TrainerHome}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const ClientStackNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="ClientHome"
      component={ClientHome}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const {isLoggedIn, userRole} = useContext(AuthContext);

  return (
    <NavigationContainer>
      {!isLoggedIn ? (
        <AuthStackNavigator />
      ) : userRole === 'admin' ? (
        <AdminStackNavigator />
      ) : userRole === 'trainer' ? (
        <TrainerStackNavigator />
      ) : (
        <ClientStackNavigator />
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;
