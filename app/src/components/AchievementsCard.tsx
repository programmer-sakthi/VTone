import { View, Text, TouchableOpacity } from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import { Trophy } from 'lucide-react-native';
import { UserContext } from '~/context/ClientContext';
import { getClientPosition, getPublicStatus } from '~/api/client/pointsService';

const AchievementsCard = ({ navigation }: any) => {
  const { user } = useContext(UserContext);
  const [position, setPosition] = useState<number | null>(null);
  useEffect(() => {
    if (!user?.id || !user?.trainerRef) return;

    getPublicStatus(user.id)
      .then(async () => {
        const pos = await getClientPosition(user.trainerRef, user.id);
       
        setPosition(pos);
      })
      .catch(console.error);
  }, []);

  return (
    <TouchableOpacity
      className="w-[45%] h-60 self-center rounded-3xl overflow-hidden bg-[#1c1c1e] p-4 pt-5 pb-6"
      onPress={() => navigation.navigate('ClientAchievements')}>
      <View className='flex-row justify-between items-center'>
        <Text className="mt-2 text-base font-semibold text-white">Achievements</Text>
        <Trophy color={'#fff'} className="right-0" />
      </View>
      <Text className="mt-2 text-[53px] font-bold text-white">{user?.points}</Text>
      {position !== null && (
          <View className="flex-row flex-wrap items-end mt-2 w-full">
  <Text className="text-3xl font-bold text-red-500">{position}</Text>
  <Text className="text-lg text-red-500 ml-0.5 translate-y-[-8px]">
    {position === 1 ? 'st' : position === 2 ? 'nd' : position === 3 ? 'rd' : 'th'}
  </Text>
  <Text className="text-sm  text-gray-400 ml-2 mt-1">on Leaderboard</Text>
</View>

      )}
      {/* <Text className="mt-2 text-sm text-gray-400">Tap to view details</Text> */}
            <Text className="mt-1 text-xs text-gray-400">Track your achievements</Text>
    </TouchableOpacity>
  );
};

export default AchievementsCard;
