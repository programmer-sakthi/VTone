import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, Text } from 'react-native';
import DailyTasks from '../components/Achievements/DailyTasks';
import Header from '../components/Achievements/Header';
import PointsDisplay from '../components/Achievements/PointsDisplay';

import StreakCalendar from '../components/Achievements/StreakCalendar';
import WeeklyTasks from '../components/Achievements/WeeklyTasks';
import { useContext, useEffect, useMemo } from 'react';
import { UserContext } from '~/context/ClientContext';
import { fetchLeaderboard, Leaderboard } from '~/api/client/pointsService';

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
  const loadLeaderboard = useMemo(() => {
    return async (): Promise<Leaderboard> => {
      try {
        const trainer = user?.trainerRef;
        return await fetchLeaderboard(trainer);
      } catch (error) {
        console.error(error);
        return { clients: [], trainerName: '' };
      }
    };
  }, [user?.trainerRef]);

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
            navigation.navigate('ClientLeaderboard', {
              Leaderboard: await loadLeaderboard(),
            });
          }}
        />
        <PointsDisplay points={user?.points || 0} />
        <StreakCalendar clientId={user?.id} />
        <Text className="mt-4 text-lg font-bold text-white">Weekly Tasks</Text>
        <WeeklyTasks tasks={weeklyTasks} />
        <DailyTasks tasks={normalTasks} />
      </LinearGradient>
    </ScrollView>
  );
};

export default ClientAchievements;
