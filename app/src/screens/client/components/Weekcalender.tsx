import { View, Text } from 'react-native';
import React, { useEffect, useState } from 'react';

const Weekcalender = () => {
  const [weekDays, setWeekDays] = useState<
    {
      label: string;
      date: number;
      isToday: boolean;
      isPast: boolean;
      isFuture: boolean;
      status: string;
    }[]
  >([]);
  useEffect(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 (Sun) - 6 (Sat)
    const sunday = new Date(today);
    sunday.setDate(today.getDate() - dayOfWeek);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const days = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(sunday);
      date.setDate(sunday.getDate() + i);
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear();
      days.push({
        label: dayNames[i],
        date: date.getDate(),
        isToday,
        isPast: date < today && !isToday,
        isFuture: date > today,
        status: i % 3 === 0 ? 'completed' : i % 3 === 1 ? 'missed' : 'inactive',
      });
    }
    setWeekDays(days);
  }, []);
  const getDotColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'missed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };
  return (
    <View className="flex-row items-center justify-between gap-4">
      {weekDays.map((day, index) => (
        <View
          key={index}
          className={`h-16 w-12 items-center justify-center rounded-xl ${
            day.isToday ? 'bg-white' : 'border border-gray-700 bg-black'
          }`}>
          <Text className={`text-xs ${day.isToday ? 'text-black' : 'text-white'}`}>
            {day.label}
          </Text>
          <Text className={`text-base font-bold ${day.isToday ? 'text-black' : 'text-white'}`}>
            {day.date}
          </Text>
          <View
            className={`mt-1 h-2 w-2 rounded-full ${
              day.isToday ? 'bg-black' : getDotColor(day.status)
            }`}
          />
        </View>
      ))}
    </View>
  );
};

export default Weekcalender;
