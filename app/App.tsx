
import { StatusBar } from 'expo-status-bar';

import './global.css';
import { AppProvider } from '~/context/AppContex';
import MainScreen from '~/screens/admin/pages/MainScreen';

export default function App() {
  return (
    <>
      <AppProvider>
        <MainScreen />
        <StatusBar style="auto" />
      </AppProvider>
    </>
  );
}
