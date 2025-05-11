import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import { format, parseISO } from 'date-fns';
import { ScrollView } from 'react-native-gesture-handler';
import { GroupedNotifications, Notification } from '~/types/Notification';

const notifications: Notification[] = [
  {
    id: 1,
    name: 'Eren',
    time: '12:30 PM',
    date: '2025-05-11',
    message: '✅ I will come to gym today.',
    image: 'https://randomuser.me/api/portraits/men/10.jpg',
  },
  {
    id: 2,
    name: 'Noelle',
    time: '8:00 AM',
    date: '2025-01-20',
    message: '❌ I will not come to gym today.',
    image: 'https://randomuser.me/api/portraits/women/10.jpg',
  },
  {
    id: 3,
    name: 'Marco',
    time: '4:24 PM',
    date: '2025-01-20',
    message: '🍗 Marco Requested to Assign Diet Plan',
    image: 'https://randomuser.me/api/portraits/men/20.jpg',
    action: true,
  },
  {
    id: 4,
    name: 'Eren',
    time: '12:30 PM',
    date: '2025-01-21',
    message: '✅ I will come to gym today.',
    image: 'https://randomuser.me/api/portraits/men/10.jpg',
  },
  {
    id: 5,
    name: 'Noelle',
    time: '8:00 AM',
    date: '2025-01-21',
    message: '❌ I will not come to gym today.',
    image: 'https://randomuser.me/api/portraits/women/10.jpg',
  },
  {
    id: 6,
    name: 'Eren',
    time: '12:30 PM',
    date: '2025-01-22',
    message: '✅ I will come to gym today.',
    image: 'https://randomuser.me/api/portraits/men/10.jpg',
  },
];

const groupByDate = (data: Notification[]) => {
  return data.reduce((acc: GroupedNotifications, item: Notification) => {
    (acc[item.date] = acc[item.date] || []).push(item);
    return acc;
  }, {} as GroupedNotifications);
};

export default function NotificationScreen() {
  const grouped = groupByDate(notifications);
  const sortedDates = Object.keys(grouped).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="mb-4 h-4 rounded-b-3xl bg-header_bg px-4" />
      <ScrollView className="flex-1 bg-black px-4 pt-6">
        {sortedDates.map((date) => (
          <View key={date} className="mb-6">
            <Text className="mb-4 text-center text-base text-lg font-semibold text-white">
              {format(parseISO(date), 'dd MMMM yyyy')}
            </Text>

            {grouped[date].map((item) => (
              <View key={item.id} className="mb-4 rounded-3xl bg-gray-90 p-4">
                <View className="flex-row items-center gap-4">
                  <Image source={{ uri: item.image }} className="h-20 w-20 rounded-xl" />
                  <View className="flex-1">
                    <View className="flex-row justify-between">
                      <Text className="text-lg font-bold text-white">{item.name}</Text>
                      <Text className="text-sm text-gray-400">{item.time}</Text>
                    </View>
                    <Text className="mt-1 text-white">{item.message}</Text>
                  </View>
                </View>

                {item.action && (
                  <TouchableOpacity className="mt-4 rounded-xl bg-red-500 py-3">
                    <Text className="text-center text-base font-semibold text-white">
                      Assign Diet Plan
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
