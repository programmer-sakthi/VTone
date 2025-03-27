// src/navigation/AdminStack.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '~/screens/admin/pages/HomeScreen';
import AdminScreen from '../../screens/admin/pages/AdminScreen';
import TrainerScreen from '~/screens/admin/pages/TrainerScreen';
import UserScreen from '~/screens/admin/pages/UserScreen';
import FeesManagement from '~/screens/admin/pages/FeesManagement';
import ClientProfileScreen from '~/screens/admin/pages/ClientProfileScreen';

const Stack = createStackNavigator();

const AdminStack: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminHome"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="AdminHome" component={HomeScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
      <Stack.Screen name="Trainer" component={TrainerScreen} />
      <Stack.Screen name="User" component={UserScreen} />
      <Stack.Screen name="Fees Management" component={FeesManagement} />
      <Stack.Screen name="Client Profile" component={ClientProfileScreen} />
    </Stack.Navigator>
  );
};

export default AdminStack;
