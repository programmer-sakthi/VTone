import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import LoginStack from '~/navigation/auth/LoginStack';
import LoginScreen from '~/screens/auth/LoginScreen';
import './global.css';
import { AuthContext, AuthProvider } from './src/context/AuthContext'; // Corrected import to AuthContext
import AdminStack from './src/navigation/admin/AdminStack';
import ClientStack from './src/navigation/client/ClientStack';
import TrainerStack from './src/navigation/trainer/TrainerStack';
import { ClientProvider } from '~/context/ClientContext';

const RootNavigator = () => {
  const { role } = useContext(AuthContext); // Use role from AuthContext

  if (role === null) {
    return <LoginStack />;
  }

  switch (role) {
    case 'admin':
      return <AdminStack />;
    case 'client':
      return <ClientStack />;
    case 'trainer':
      return <TrainerStack />;
    default:
      return <LoginScreen />;
  }
};

const App: React.FC = () => {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      try {
        // Pre-load any resources here if needed
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    };

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <AuthProvider>
      <ClientProvider>
        <NavigationContainer onReady={onLayoutRootView}>
          <RootNavigator />
        </NavigationContainer>
      </ClientProvider>
    </AuthProvider>
  );
};

export default App;
