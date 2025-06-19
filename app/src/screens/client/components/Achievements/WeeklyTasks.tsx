import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useContext, useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { getCurrentWeekAttendance } from '~/api/client/attendence';
import { getWeeklyMealStats } from '~/api/client/getweekCaloriesData';
import { UserContext } from '~/context/ClientContext';
import { db } from '~/firebase/firebaseConfig';

type Task = {
  title: string;
  value: number;
  image: string;
};

const WeeklyTasks = () => {
  const { user } = useContext(UserContext);
  const clientId = user?.id;

  const [weekData, setWeekData] = useState<number | null>(null);
  const [weekDataCal, setWeekDataCal] = useState<number | null>(null);
  const [totalCaloriesGoal, setTotalCaloriesGoal] = useState(0);

  useEffect(() => {
    if (!clientId) return;

    const fetchWeek = async () => {
      try {
        const data = await getCurrentWeekAttendance();

        setWeekData(data.weekAttendance.filter((value) => value == 1).length);
        const clientDoc = await getDoc(doc(db, 'Clients', clientId));
        if (clientDoc.exists()) {
          const clientData = clientDoc.data();
          if (clientData.goals?.dailyCalories) setTotalCaloriesGoal(clientData.goals.dailyCalories);
        }
      } catch (err) {
        console.error('Error fetching weekly attendance:', err);
      }
    };

    fetchWeek();
  }, [clientId]);

  useEffect(() => {
    if (!clientId) return;

    const fetchWeek = async () => {
      try {
        const data = await getWeeklyMealStats(clientId, totalCaloriesGoal);
        // console.log(totalCaloriesGoal, data);

        setWeekDataCal(data);
      } catch (err) {
        console.error('Error fetching weekly attendance:', err);
      }
    };

    fetchWeek();
  }, [clientId, totalCaloriesGoal]);

  const weeklyTasks = [
    {
      title: 'Train for 6 days without skipping a day',
      value: weekData,
      image: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1',
    },
    {
      title: "Complete this week's calorie goal",
      value: weekDataCal ? weekDataCal : 0,
      image: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1',
    },
  ];
  return (
    <View className="mt-2 overflow-hidden rounded-4xl">
      <LinearGradient
        colors={['#FD555566', '#111214']}
        start={{ x: 0, y: 0.0 }}
        end={{ x: 0, y: 0.3 }}
        className="rounded-xl px-2">
        <View className=" h-26 flex-row items-center justify-between px-4">
          <View className="mb-4 ml-4 mt-4 flex-1 items-start justify-between">
            <Text className="text-4xl font-bold text-white">+100 Points</Text>
            <Text className="mb-4 mt-1 text-lg text-gray-300">upon completing this tasks</Text>
          </View>
          <Image
            source={require('~/constants/images/openmoji_coin.png')}
            className="right-0 top-2 h-32 w-36"
            resizeMode="cover"
          />
        </View>
      {/* </LinearGradient>
      <LinearGradient colors={['#24262BB2', '#151315']} className="mb-4 rounded-4xl px-4"> */}
        <View className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
          <Image
            source={{ uri: weeklyTasks[0].image }}
            className="mr-3 h-24 w-24 rounded-xl"
            resizeMode="cover"
          />
          <View className="flex-1">
            <Text className="w-3/5 text-xl font-semibold text-white">{weeklyTasks[0].title}</Text>
            <View className="flex-row items-center justify-around">
              <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
                <View
                  className="h-full w-1/5 rounded-full bg-red-500"
                  style={{ width: `${((weekData ? weekData : 0) / 7) * 100}%` }}
                />
              </View>
              <Text className="mt-1 text-xs text-gray-400">{weeklyTasks[0].value}/6</Text>
            </View>
          </View>
        </View>

        <View className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
          <Image
            source={{ uri: weeklyTasks[1].image }}
            className="mr-3 h-24 w-24 rounded-xl"
            resizeMode="cover"
          />
          <View className="flex-1">
            <Text className="w-3/5 text-xl font-semibold text-white">{weeklyTasks[1].title}</Text>
            <View className="flex-row items-center justify-around">
              <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
                <View
                  className="h-full  rounded-full bg-red-500"
                  style={{ width: `${((weekDataCal ? weekDataCal : 0) / 7) * 100}%` }}
                />
              </View>
              <Text className="mt-1 text-xs text-gray-400">{weeklyTasks[1].value}/7</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default WeeklyTasks;
