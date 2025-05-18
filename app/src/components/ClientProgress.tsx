import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, onSnapshot } from 'firebase/firestore';
import { Flame } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fetchHydration } from '~/api/client/hydration';
import { db } from '~/firebase/firebaseConfig';

export default function ClientProgress({ navigation }: any) {
  return (
    <View className="flex-row justify-between">
      <HydrationCard navigation={navigation} />
      <CalorieCard navigation={navigation} />
    </View>
  );
}

// 🔹 HydrationCard Component
function HydrationCard({ navigation }: any) {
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
  );
}

// 🔸 CalorieCard Component
function CalorieCard({ navigation }: any) {
  const totalCalories = 2500;
  const remainingCalories = 1409;
  const progress = ((totalCalories - remainingCalories) / totalCalories) * 100;

  const radius = 50;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const progressStroke = (progress / 100) * circumference;

  return (
    <View className="w-[50%] self-center rounded-3xl bg-[#1c1c1e] p-4">
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-white">Calorie</Text>
        <Flame size={20} color="#fff" />
      </View>

      {/* Circular Progress */}
      <View className="items-center justify-center">
        <Svg height="140" width="140" viewBox="0 0 120 120">
          <Circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#2e2e30"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#ef4444"
            strokeWidth={strokeWidth}
            strokeDasharray={`${progressStroke}, ${circumference}`}
            strokeLinecap="round"
            fill="none"
            rotation="-90"
            origin="60, 60"
          />
        </Svg>
        {/* Text inside circle */}
        <View className="absolute items-center">
          <Text className="text-xl font-bold text-white">{remainingCalories.toLocaleString()}</Text>
          <Text className="mt-1 text-sm text-white">left {totalCalories} kcal</Text>
        </View>
      </View>
    </View>
  );
}
