// DailyTasks.tsx
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Image, Text, View, ActivityIndicator } from 'react-native';
import * as Progress from 'react-native-progress';
import { doc, getDoc } from 'firebase/firestore';
import { getMeals } from '~/api/client/meals';
import { UserContext } from '~/context/ClientContext';
import { db } from '~/firebase/firebaseConfig';

type Task = {
  title: string;
  value: string;
  image: string;
};

type Props = {
  tasks: Task[];
};

const DailyTasks = ({ tasks }: Props) => {
  const selectedDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const { user } = useContext(UserContext);
  const [caloriesEaten, setCaloriesEaten] = useState<number>(0);
  const [caloriesGoal, setCaloriesGoal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchMacrosAndGoals = async () => {
      setLoading(true);
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        // Fetch meals and sum calories
        const meals = await getMeals(user.id, selectedDate);
        let totalCalories = 0;
        if (meals) {
          Object.values(meals).forEach((mealItems) =>
            mealItems.forEach((item) => {
              totalCalories += item.calories || 0;
            })
          );
        }
        setCaloriesEaten(totalCalories);

        // Fetch client goal doc
        const clientSnap = await getDoc(doc(db, 'Clients', user.id));
        if (clientSnap.exists()) {
          const data = clientSnap.data();
          setCaloriesGoal(data.goals?.dailyCalories ?? 0);
        }
      } catch (err) {
        console.error('Error fetching macros and goals:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMacrosAndGoals();
  }, [user?.id, selectedDate]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View className="mb-10 mt-2 px-4">
      <Text className="mb-2 text-lg font-bold text-white">Gain Points by</Text>

      {/* Static “Lose 500g” Card */}
      <View className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
        <Image
          source={require('../../../../../assets/ac78810e3c582153cec0d7ac784b1ba1544e4736.jpg')}
          className="mr-3 h-24 w-24 rounded-xl"
          resizeMode="cover"
        />
        <View className="flex-1">
          <Text className="w-full text-lg font-semibold text-white">Lose 500g body weight</Text>
          <View className="mt-2 flex-row items-center">
            <View style={{ flex: 1 }}>
              <Text className="text-xs text-white">+50 pt</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Dynamic Tasks */}
      {tasks.map((task, index) => {
        const rawProgress = caloriesGoal > 0 ? caloriesEaten / caloriesGoal : 0;

        return (
          <View key={index} className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
            <Image
              source={require('../../../../../assets/04c96bc79418a6829557644647cdd71e224b18bf.jpg')}
              className="mr-3 h-24 w-24 rounded-xl"
              resizeMode="cover"
            />
            <View className="flex-1">
              <Text className="w-full text-lg font-semibold text-white">{task.title}</Text>
              <Text className="mt-1 text-xs text-gray-400">
                {caloriesEaten}/{caloriesGoal}
              </Text>

              <View className="flex-row items-center justify-around">
                <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
                  <View
                    className="h-full rounded-full bg-red-500"
                    style={{ width: `${(rawProgress > 1 ? 1 : rawProgress) * 100}%` }}
                  />
                </View>
                <Text className="mt-1 text-xs text-gray-400">+10pt</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default DailyTasks;
