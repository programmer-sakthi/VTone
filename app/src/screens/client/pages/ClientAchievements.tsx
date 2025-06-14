import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, Text, View, Image } from 'react-native';
import DailyTasks from '../components/Achievements/DailyTasks';
import Header from '../components/Achievements/Header';
import PointsDisplay from '../components/Achievements/PointsDisplay';

import StreakCalendar from '../components/Achievements/StreakCalendar';
import WeeklyTasks from '../components/Achievements/WeeklyTasks';
import { useContext, useEffect, useMemo, useState } from 'react';
import { UserContext } from '~/context/ClientContext';
import { getPublicStatus, getClientPosition } from '~/api/client/pointsService';

const weeklyTasks = [
  {
    title: 'Lose 500g this week from body weight',
    value: '0/500',
    image: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1',
  },
  {
    title: "Complete this week's calorie goal",
    value: '0/11,900',
    image: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1',
  },
];

const normalTasks = [...weeklyTasks];

type ClientAchievementsProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<any>;
};

const ClientAchievements = ({ navigation }: ClientAchievementsProps) => {
  const { user } = useContext(UserContext);

  const [position, setPosition] = useState<number | null>(null);
  const [isPublic, setIsPublic] = useState<boolean>(false);

  useEffect(() => {
    if (!user?.id || !user?.trainerRef) return;

    // 1) fetch public flag
    getPublicStatus(user.id)
      .then(async (pub) => {
        console.log(pub);
        setIsPublic(pub);
        if (pub) {
          // 2) only if public, fetch position
          const pos = await getClientPosition(user.trainerRef, user.id);
          console.log(pos);
          if (pos) {
            setPosition(pos);
          }
        }
      })
      .catch(console.error);
  }, [user?.id, user?.trainerRef]);

  return (
    <ScrollView className="flex-1 bg-black">
      <LinearGradient
        colors={['#FD555566', '#111214']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        className="px-4 pb-8 pt-12">
        <Header
          onBack={() => navigation.goBack()}
          onLeaderboard={async () => {
            navigation.navigate('ClientLeaderboard');
          }}
        />
        <PointsDisplay points={user?.points || 0} />
        <StreakCalendar clientId={user?.id} />
        {isPublic && position != null && (
          <View className="mt-5 justify-around  overflow-hidden rounded-xl ">
            <LinearGradient
              colors={['#592627', '#411F21', '#2A191B', '#111214']}
              locations={[0, 0.1683, 0.5481, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              className="flex-row items-center px-4 py-8">
              <Image source={{ uri: user?.profileImage }} className="mr-4 h-24 w-24 rounded-xl" />
              <View className="ml-6">
                <Text className="text-4xl font-bold text-white">
                  {position}
                  <Text className="text-2xl font-medium">th</Text>
                </Text>
                <Text className="text-lg text-gray-300">on the Leader Board</Text>
              </View>
            </LinearGradient>
          </View>
        )}

        <Text className="mt-4 text-lg font-bold text-white">Weekly Tasks</Text>
        <WeeklyTasks tasks={weeklyTasks} />
        <DailyTasks tasks={normalTasks} />
      </LinearGradient>
    </ScrollView>
  );
};

export default ClientAchievements;
