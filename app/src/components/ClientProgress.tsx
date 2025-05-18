import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fetchHydration } from '~/api/client/hydration'; 
import { db } from '~/firebase/firebaseConfig';

export default function ClientProgress({ navigation }: any) {
  const totalCalories = 2500;
  const remainingCalories = 1409;
  const progress = ((totalCalories - remainingCalories) / totalCalories) * 100;

  const [loading, setLoading] = useState(true);
  const [hydrationData, setHydrationData] = useState({
    glassCount: 0,
    targetGlassCount: 16,
    date: '',
  });

  const unsubscribeRef = useRef(null);

  useEffect(() => {
    const setupHydrationListener = async () => {
      try {
        const initialData = await fetchHydration();
        setHydrationData(initialData);

        const clientId = await AsyncStorage.getItem('userId');
        if (!clientId) {
          console.error('Client ID not found');
          setLoading(false);
          return;
        }

        const clientRef = doc(db, 'Clients', clientId);
        const unsubscribe = onSnapshot(
          clientRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data().Hydration;
              if (data) {
                setHydrationData(data);
              }
            }
            setLoading(false);
          },
          (error) => {
            console.error('Error setting up hydration listener:', error);
            setLoading(false);
          }
        );

        unsubscribeRef.current = unsubscribe;
      } catch (error) {
        console.error('Error initializing hydration data:', error);
        setLoading(false);
      }
    };

    setupHydrationListener();
    return () => unsubscribeRef.current?.();
  }, []);

  const hydrationProgress = (hydrationData.glassCount / hydrationData.targetGlassCount) * 100;
  const litersConsumed = (hydrationData.glassCount * 0.25).toFixed(1);
  const targetLiters = (hydrationData.targetGlassCount * 0.25).toFixed(1);

  return (
    <View className="flex-row justify-between">
      {/* Hydration Card */}
      <TouchableOpacity
        className="w-[48%] rounded-2xl bg-[#4A90E2] p-4"
        onPress={() => navigation.navigate('HydrationTracker')}>
        <Text className="mb-2 text-sm font-semibold text-white">Hydration</Text>

        {loading ? (
          <View className="items-center justify-center py-4">
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : (
          <View className="my-1">
            <Text className="text-2xl font-bold text-white">{litersConsumed}L</Text>
            <Text className="mb-2 text-xs text-white/70">
              {hydrationData.glassCount}/{hydrationData.targetGlassCount} glasses ({targetLiters}L)
            </Text>
            <View className="h-3 w-full overflow-hidden rounded-full bg-white/20">
              <View
                className="h-full bg-white"
                style={{ width: `${Math.min(hydrationProgress, 100)}%` }}
              />
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* Calorie Card */}
      <View className="w-[48%] rounded-2xl bg-[#1c1c1e] p-4">
        <Text className="mb-2 text-sm font-semibold text-white">Calories</Text>
        <View className="items-center justify-center">
          <Svg height="100" width="100" viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="40" stroke="#2e2e30" strokeWidth="10" fill="none" />
            <Circle
              cx="50"
              cy="50"
              r="40"
              stroke="#ef4444"
              strokeWidth="10"
              strokeDasharray={`${(progress / 100) * 251}, 251`}
              strokeLinecap="round"
              fill="none"
              rotation="-90"
              origin="50, 50"
            />
          </Svg>
          <Text className="absolute text-lg font-bold text-white">{remainingCalories} kcal</Text>
          <Text className="absolute top-[55px] text-xs text-white/70">of {totalCalories} kcal</Text>
        </View>
      </View>
    </View>
  );
}
