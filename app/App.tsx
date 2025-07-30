import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useContext, useEffect, useState } from 'react';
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
        console.log(process.env.BACKEND_URL);
        axios.get(`${process.env.BACKEND_URL}/api/test`) // No await here
          .then(res => console.log(res.data))
          .catch(e => console.warn(e));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    };

    prepare();
  }, []);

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
