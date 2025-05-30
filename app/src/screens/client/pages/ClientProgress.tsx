import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import CaloriesAndMacrosProgress from '../components/Progress/CaloriesAndMacrosProgress';
import WeightProgress from '../components/Progress/WeightProgress';

const ClientProgress = ({ navigation }: any) => {
  const [clientId, setClientId] = useState<string>('');

  useEffect(() => {
    const fetchClientId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (id) setClientId(id);
    };
    fetchClientId();
  }, []);

  return (
    <ScrollView className="flex-1 bg-black">
      <WeightProgress navigation={navigation} clientId={clientId} setClientId={setClientId} />
      <CaloriesAndMacrosProgress clientId={clientId} />
    </ScrollView>
  );
};

export default ClientProgress;
