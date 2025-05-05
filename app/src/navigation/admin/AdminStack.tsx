// src/navigation/AdminStack.tsx
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '~/screens/admin/pages/HomeScreen';
import AdminScreen from '../../screens/admin/pages/AdminScreen';
import TrainerScreen from '~/screens/admin/pages/TrainerScreen';
import UserScreen from '~/screens/admin/pages/UserScreen';
import FeesManagement from '~/screens/admin/pages/FeesManagement';
import CustomHeader from '~/screens/admin/components/CustomStackHeader';
import TrainerProfile from '~/screens/admin/pages/TrainerProfile';
import ClientProfileScreen from '~/screens/admin/pages/ClientProfileScreen';

const Stack = createStackNavigator();

const AdminStack: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="AdminHome"
      screenOptions={({ route }) => ({
        header:
          route.name === 'ClientProfile' ? undefined : () => <CustomHeader title={route.name} />,
      })}>
      <Stack.Screen name="AdminHome" component={HomeScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
      <Stack.Screen name="Trainer" component={TrainerScreen} />
      <Stack.Screen name="Clients" component={UserScreen} />
      <Stack.Screen name="Fees Management" component={FeesManagement} />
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

export default AdminStack;
