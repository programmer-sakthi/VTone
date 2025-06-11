import React, { useContext, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';

import { UserContext } from '~/context/ClientContext';
import { Leaderboard, LeaderboardEntry } from '~/api/client/pointsService';

type ClientLeaderboardProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<any>;
};

const crownConfigs = [
  { color: '#FFB133' /* gold */ },
  { color: '#C0C0C0' /* silver */ },
  { color: '#906323' /* bronze */ },
];

const ClientLeaderboard = ({ navigation, route }: ClientLeaderboardProps) => {
  const { user } = useContext(UserContext);
  const { Leaderboard } = route.params;

  // sort descending by points
  const sortedClients = useMemo(() => {
    return [...Leaderboard?.clients].sort((a, b) => b.points - a.points);
  }, [Leaderboard?.clients]);

  return (
    <ScrollView className="flex-1 " style={{ backgroundColor: '#111214' }}>
      {/* Header Gradient + Back Button + Title */}
      <LinearGradient
        colors={['#FD555566', '#111214']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        className="px-4 pb-8 pt-12">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mb-4 h-8 w-8 items-center justify-center rounded-full bg-white/20">
          <FontAwesome5 name="chevron-left" size={16} color="white" />
        </TouchableOpacity>

        <Text className="mb-6 text-center text-3xl font-medium text-white">Achievements</Text>

        {/* Current User Card */}
        <View className="mb-8 items-center">
          <Image source={{ uri: user?.profileImage }} className="mb-4 h-48 w-48 rounded-2xl" />
          <Text className="mb-1 text-3xl font-semibold text-white">{user?.name}</Text>
          <Text className="text-4xl font-bold text-white">{user?.points ? user?.points : ''}</Text>
        </View>
      </LinearGradient>

      {/* Leaderboard List */}
      <View className="mt-4 px-4">
        <Text className="mb-4 text-2xl font-semibold text-white">LeaderBoard</Text>

        {sortedClients.map((entry: LeaderboardEntry, idx: number) => (
          <View
            key={entry.name + idx}
            className="mb-3 flex-row items-center rounded-xl px-5 py-6"
            style={{ backgroundColor: '#24262BB2' }}>
            <Image source={{ uri: entry.profileImage }} className="mr-4 h-12 w-12 rounded-full" />

            <View className="flex-1">
              <Text className="text-base font-medium text-white">{entry.name}</Text>
              <Text className="text-sm text-gray-300">{entry.points}</Text>
            </View>

            {/* Crown for top 3, rank number otherwise */}
            {idx < 3 ? (
              <FontAwesome5 name="crown" size={24} color={crownConfigs[idx].color} />
            ) : (
              <Text className="text-sm text-gray-400">{idx + 1}</Text>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default ClientLeaderboard;
