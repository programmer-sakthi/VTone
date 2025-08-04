import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { Flame } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { fetchHydration } from '~/api/client/hydration';
import { db } from '~/firebase/firebaseConfig';
import BottleProgressBar from './BottleProgressBar';
import AchievementsCard from './AchievementsCard';

export default function ClientProgress({ navigation }: any) {
  return (
    <View className="flex-row justify-around gap-6">
      <AchievementsCard navigation={navigation} />
      <CalorieCard navigation={navigation} />
    </View>
  );
}

// HydrationCard Component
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
      className="w-[43%] rounded-3xl bg-[#4A90E2] p-4"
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
          <View className="w-full flex-1 overflow-hidden ">
            <BottleProgressBar progress={hydrationProgress} />
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

// 🔸 CalorieCard Component
function CalorieCard({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [mealData, setMealData] = useState<{ [key: string]: any[] }>({});
  const [consumedCalories, setConsumedCalories] = useState(0);
  const [hasGoals, setHasGoals] = useState(false);
  const [totalCalories, setTotalCalories] = useState(0);

  const unsubscribeRef = useRef<any>(null);

  useEffect(() => {
    const setupDataListener = async () => {
      try {
        const clientId = await AsyncStorage.getItem('userId');
        if (!clientId) {
          console.error('Client ID not found');
          setLoading(false);
          return;
        }

        // Fetch client details for goals
        const clientRef = doc(db, 'Clients', clientId);
        const clientDoc = await getDoc(clientRef);

        if (clientDoc.exists()) {
          const clientData = clientDoc.data();
          if (clientData.goals?.dailyCalories > 0) {
            setTotalCalories(clientData.goals.dailyCalories);
            setHasGoals(true);
          } else {
            setHasGoals(false);
          }
        }

        // Set up meals listener
        const today = new Date().toISOString().split('T')[0];
        const mealsRef = collection(clientRef, 'Meals');
        const mealDocRef = doc(mealsRef, today);

        const unsubscribe = onSnapshot(
          mealDocRef,
          (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setMealData(data);

              // Calculate total consumed calories
              let total = 0;
              Object.values(data).forEach((meals: any[]) => {
                meals.forEach((meal) => {
                  total += meal.calories || 0;
                });
              });
              setConsumedCalories(total);
            }
            setLoading(false);
          },
          (error) => {
            console.error('Error setting up meal listener:', error);
            setLoading(false);
          }
        );

        unsubscribeRef.current = unsubscribe;
      } catch (error) {
        console.error('Error initializing data:', error);
        setLoading(false);
      }
    };

    setupDataListener();
    return () => unsubscribeRef.current?.();
  }, []);

  if (!hasGoals) {
    return (
      <View className="w-[45%] h-60 self-center rounded-3xl bg-[#1c1c1e] p-4">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-base font-semibold text-white">Calorie</Text>
          <Flame size={20} color="#fff" />
        </View>
        <View className="items-center justify-center py-8">
          <Text className="text-center text-lg font-semibold text-gray-400">
            Set your goals to track calories
          </Text>
          <TouchableOpacity
            className="mt-4 rounded-xl bg-red-500 px-6 py-2"
            onPress={() => navigation.navigate('ClientProfile')}>
            <Text className="text-base font-semibold text-white">Set Goals</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const remainingCalories = Math.max(0, totalCalories - consumedCalories);
  const progress = ((totalCalories - remainingCalories) / totalCalories) * 100;

  const radius = 50;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const progressStroke = (progress / 100) * circumference;

  return (
    <TouchableOpacity className="w-[45%] h-60 self-center rounded-3xl bg-[#1c1c1e] p-4" onPress={() => navigation.navigate('DietPlan')}>
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <Text className="text-base font-semibold text-white">Calorie</Text>
        <Flame size={20} color="#fff" />
      </View>

      {/* Circular Progress */}
      <View className="items-center justify-center">
        {loading ? (
          <View className="h-[140px] items-center justify-center">
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : (
          <>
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
              <Text className="text-xl font-bold text-white">
                {(totalCalories < consumedCalories
                  ? consumedCalories
                  : remainingCalories
                ).toLocaleString()}
              </Text>
              <Text className="mt-1 text-sm text-white">left {remainingCalories} kcal</Text>
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}
