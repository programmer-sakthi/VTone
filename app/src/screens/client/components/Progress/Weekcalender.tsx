import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getMeals } from '../../../../api/client/meals';

const screenWidth = Dimensions.get('window').width;

interface WeekcalenderProps {
  onDateSelect: (date: string) => void;
  isModalVisible?: boolean; // Add this prop to control calendar visibility/behavior
}

const Weekcalender: React.FC<WeekcalenderProps> = ({
  onDateSelect,
  isModalVisible = false, // Default to false
}) => {
  const [weekDays, setWeekDays] = useState<
    {
      label: string;
      date: number;
      isToday: boolean;
      isPast: boolean;
      isFuture: boolean;
      status: string;
      fullDate: string;
    }[]
  >([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const scrollViewRef = useRef<ScrollView>(null);

  const fetchMealStatus = async (date: string) => {

    try {
      const clientId = await AsyncStorage.getItem('userId');
      if (!clientId) return 'inactive';

      const meals = await getMeals(clientId, date);
      if (meals && Object.keys(meals).length > 0) {
        return 'completed';
      }
      return 'missed';
    } catch (error) {
      console.error('Error fetching meal status:', error);
      return 'inactive';
    }
  };

  useEffect(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 (Sun) - 6 (Sat)
    const sunday = new Date(today);
    sunday.setDate(today.getDate() - dayOfWeek);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const days = [];

    // Generate 3 weeks of data (previous week, current week, next week)
    for (let week = -1; week <= 1; week++) {
      const weekStart = new Date(sunday);
      weekStart.setDate(sunday.getDate() + week * 7);

      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const isToday =
          date.getDate() === today.getDate() &&
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear();

        const fullDate = date.toISOString().split('T')[0];
        const isPast = date < today && !isToday;
        const isFuture = date > today;

        // Set initial status based on date
        let status = 'inactive';
        if (isPast) {
          status = 'missed'; // Initially set as missed for past dates
        } else if (isFuture) {
          status = 'inactive';
        } else if (isToday) {
          status = 'missed'; // Initially set as missed for today
        }

        days.push({
          label: dayNames[i],
          date: date.getDate(),
          isToday,
          isPast,
          isFuture,
          status,
          fullDate,
        });
      }
    }

    setWeekDays(days);
    setSelectedDate(today.toISOString().split('T')[0]);

    // Fetch meal status for all past dates
    const fetchAllMealStatuses = async () => {
      const updatedDays = [...days];
      for (let i = 0; i < updatedDays.length; i++) {
        const day = updatedDays[i];
        if (day.isPast || day.isToday) {
          const status = await fetchMealStatus(day.fullDate);
          updatedDays[i] = { ...day, status };
        }
      }
      setWeekDays(updatedDays);
    };

    fetchAllMealStatuses();

    // Scroll to today's date after a short delay to ensure the view is rendered
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        x: ((screenWidth - 48) / 7) * 7, // Center week (7 days)
        animated: false,
      });
    }, 100);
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

  const handleDatePress = (fullDate: string) => {
    // Prevent interaction when modal is visible
    if (isModalVisible) return;

    setSelectedDate(fullDate);
    onDateSelect(fullDate);
  };

  // If modal is visible and we want to hide the calendar completely
  // if (isModalVisible) {
  //   return null;
  // }

  return (
    <View
      style={{
        zIndex: isModalVisible ? 1 : 10,
        position: 'relative',
        pointerEvents: isModalVisible ? 'none' : 'auto',
      }}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-row"
        scrollEnabled={!isModalVisible} // Disable scrolling when modal is visible
        contentContainerStyle={{ paddingHorizontal: 4 }}>
        {weekDays.map((day, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleDatePress(day.fullDate)}
            disabled={isModalVisible} // Disable touch when modal is visible
            className={`mx-1 h-16 w-12 items-center justify-center rounded-xl ${
              day.fullDate === selectedDate
                ? 'bg-white'
                : day.isToday
                  ? 'border-2 border-white bg-black'
                  : 'border border-gray-700 bg-black'
            }`}>
            <Text
              className={`text-xs ${day.fullDate === selectedDate ? 'text-black' : 'text-white'}`}>
              {day.label}
            </Text>
            <Text
              className={`text-base font-bold ${
                day.fullDate === selectedDate ? 'text-black' : 'text-white'
              }`}>
              {day.date}
            </Text>
            <View
              className={`mt-1 h-2 w-2 rounded-full ${
                day.fullDate === selectedDate
                  ? 'bg-black'
                  : day.isToday
                    ? 'bg-white'
                    : getDotColor(day.status)
              }`}
            />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default Weekcalender;
