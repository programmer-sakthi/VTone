import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot } from 'firebase/firestore';
import BottleProgressBar from './BottleProgressBar';
import { db } from '~/firebase/firebaseConfig';

export function HydrationCard({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [hydrationData, setHydrationData] = useState({
    glassCount: 0,
    targetGlassCount: 16,
    date: '',
  });

  const unsubscribeRef = useRef<any>(null);

  useEffect(() => {
    const setupHydrationListener = async () => {
      try {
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
    <View className="w-full rounded-3xl bg-[#4A90E2] p-5">
  <Text className="mb-3 text-lg font-bold text-white">Hydration</Text>

  {loading ? (
    <View className="items-center justify-center py-6">
      <ActivityIndicator color="#ffffff" />
    </View>
  ) : (
    <View className="flex-row justify-between items-center">
      {/* Left side: Hydration text */}
      <View className="flex-1">
        <Text className="text-4xl font-extrabold text-white">{litersConsumed}L</Text>
        <Text className="mt-1 text-sm text-white/70">
          {hydrationData.glassCount}/{hydrationData.targetGlassCount} glasses ({targetLiters}L)
        </Text>

        {/* Extra info */}
        <View className="mt-4">
          <Text className="text-white text-xs">Progress: {hydrationProgress.toFixed(0)}%</Text>
          <Text className="text-white text-xs mt-1">
            Status:{' '}
            {hydrationProgress >= 100
              ? 'Goal Achieved 🎉'
              : hydrationProgress >= 75
              ? 'Almost there 💪'
              : hydrationProgress >= 50
              ? 'Keep Going 💧'
              : 'Drink more water 🥤'}
          </Text>
        </View>
      </View>

      {/* Right side: Smaller bottle */}
      <View className="w-[35%]">
        <BottleProgressBar progress={hydrationProgress} />
      </View>
    </View>
  )}
</View>

  );
}
