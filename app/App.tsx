// App.tsx
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, AuthContext } from './src/context/AppContex';
import * as SplashScreen from 'expo-splash-screen';
import AdminStack from './src/navigation/admin/AdminStack';
import './global.css';
//import TrainerStack from './src/navigation/TrainerStack';
import LoginScreen from '~/screens/auth/LoginScreen';
import ClientStack from '~/navigation/client/ClientStack';
import TrainerStack from '~/navigation/trainer/TrainerStack';

const RootNavigator = () => {
  const { role } = useContext(AuthContext);

  if (role === null) {
    return <LoginScreen />;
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
      <NavigationContainer onReady={onLayoutRootView}>
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
};

export default App;
