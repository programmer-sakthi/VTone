// src/navigation/AdminStack.tsx
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '~/screens/admin/pages/HomeScreen';
import AdminScreen from '../../screens/admin/pages/AdminScreen';
import TrainerScreen from '~/screens/admin/pages/TrainerScreen';
import UserScreen from '~/screens/admin/pages/UserScreen';
import FeesManagement from '~/screens/admin/pages/FeesManagement';
import CustomHeader from '~/screens/admin/components/CustomStackHeader';
import TrainerProfile from '~/screens/admin/pages/TrainerProfile';
import ClientProfileScreen from '~/screens/admin/pages/ClientProfileScreen';
import { handleFetchClient } from '~/api/admin/fetchClient';
import { handleTrainerFetch } from '~/api/admin/fetchTrainer';
import StartupScreen from '~/components/StartUpScreen';
import { Client } from '~/api/admin/fetchClient'; // Adjust the import path as necessary
import { Trainer } from '~/api/admin/fetchTrainer'; // Adjust the import path as necessary

const Stack = createStackNavigator();

export const AdminContext = createContext<any>(null);

const AdminStack: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);

  // Generic fetchData function
  const fetchData = useCallback(
    async (fetcher?: () => Promise<any>, setter?: (data: any) => void) => {
      if (fetcher && setter) {
        const data = await fetcher();
        setter(data);
      } else {
        // Default: fetch both
        const [clientList, trainerList] = await Promise.all([
          handleFetchClient(),
          handleTrainerFetch(),
        ]);
        setClients(clientList);
        setTrainers(trainerList);
      }
    },
    []
  );

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([
        fetchData(handleFetchClient, setClients),
        fetchData(handleTrainerFetch, setTrainers),
      ]);
      setLoading(false);
    };
    fetchAll();
  }, [fetchData]);

  if (loading) {
    return <StartupScreen />;
  }

  return (
    <AdminContext.Provider
      value={{ clients, setClients, trainers, setTrainers, fetchData, loading }}>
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
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ClientProfile"
          component={ClientProfileScreen}
          initialParams={{ trainerId: null }}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </AdminContext.Provider>
  );
};

export default AdminStack;
