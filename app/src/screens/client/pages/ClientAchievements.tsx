import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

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

const normalTasks = [...weeklyTasks]; // Repeat for demo

type ClientAchievementsProps = {
  navigation: StackNavigationProp<any>;
  route: RouteProp<any>;
};

const ClientAchievements = ({ navigation }: ClientAchievementsProps) => {
  return (
    <ScrollView className="flex-1 bg-black">
      <LinearGradient
        colors={['#FD555566', '#111214']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.4 }}
        className="px-4 pb-8 pt-12">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]"
            onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-white">Achievements</Text>
          <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-lg bg-[#0000004D]">
            <Ionicons name="gift" size={24} color="white" />
          </TouchableOpacity>
        </View>

        <View className="mt-6 items-center">
          <Text className="text-lg text-white">Total Points</Text>
          <Text className="mt-1 text-8xl font-bold text-white">120</Text>
        </View>

        <View className="mt-6 rounded-4xl bg-gray-90 p-4">
          <Text className="mb-1 text-2xl font-medium text-white">🔥 70 days streak</Text>
          <Text className="mb-3 text-lg text-gray-400">
            {`         `}Let’s go, there’s no one to stop you
          </Text>
          <View className="flex-row justify-between">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <View
                key={i}
                className={`h-16 w-12 items-center justify-center rounded-lg ${
                  i < 5 ? 'bg-[##151619] text-white' : 'bg-[##151619] opacity-50'
                }`}>
                <Text className="text-sm text-white">{d}</Text>
                {i < 5 && <Text className="mt-1 text-[12px] text-gray-300">+10</Text>}
              </View>
            ))}
          </View>
        </View>

        <Text className="mt-4 text-base text-lg font-bold text-white">Weekly Tasks</Text>
        <View className="mt-2 overflow-hidden rounded-3xl">
          <LinearGradient colors={['#FD555599', '#11121400']} className="mb-4 rounded-xl p-4">
            <Text className="text-5xl font-bold text-white">+100 Points</Text>
            <Text className="mb-4 mt-1 text-xl text-gray-300">upon completing this tasks</Text>

            {weeklyTasks.map((task, index) => (
              <View key={index} className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
                <Image
                  source={{ uri: task.image }}
                  className="mr-3 h-24 w-24 rounded-xl"
                  resizeMode="cover"
                />
                <View className="flex-1">
                  <Text className="w-3/5 text-xl font-semibold text-white">{task.title}</Text>
                  <View className="flex-row items-center justify-around">
                    <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
                      <View className="h-full w-1/5 rounded-full bg-red-500" />
                    </View>
                    <Text className="mt-1 text-xs text-gray-400">{task.value}</Text>
                  </View>
                </View>
              </View>
            ))}
          </LinearGradient>
        </View>

        <View className="mb-10 mt-2 px-4">
          <Text className="mb-2 text-base text-lg font-bold text-white">Normal Tasks</Text>

          {normalTasks.map((task, index) => (
            <View key={index} className="mb-3 flex-row items-center rounded-2xl bg-gray-90 p-3">
              <Image
                source={{ uri: task.image }}
                className="mr-3 h-24 w-24 rounded-xl"
                resizeMode="cover"
              />
              <View className="flex-1">
                <Text className="w-3/5 text-xl font-semibold text-white">{task.title}</Text>
                <Text className="mt-1 text-xs text-gray-400">{task.value}</Text>
                <View className="flex-row items-center justify-around">
                  <View className="mt-2 h-2 w-4/5 overflow-hidden rounded-full bg-gray-700">
                    <View className="h-full w-1/5 rounded-full bg-red-500" />
                  </View>
                  <Text className="mt-1 text-xs text-gray-400">+120 pt</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </LinearGradient>
    </ScrollView>
  );
};

export default ClientAchievements;
