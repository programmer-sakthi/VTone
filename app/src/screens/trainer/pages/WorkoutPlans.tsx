import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import tw from 'twrnc';
import { Ionicons } from '@expo/vector-icons';
import WorkoutDayCard from '../components/WorkoutDayCard';

dayjs.extend(isoWeek);

const dummyWorkoutPlans = [
  {
    clientId: 'C002',
    date: '15-05-2025',
    workoutName: 'Pushups',
    exercises: [
      {
        name: 'Pushups',
        sets: [
          { reps: '15', weight: 'bodyweight' },
          { reps: '12', weight: 'bodyweight' },
          { reps: '10', weight: 'bodyweight' },
        ],
      },
    ],
    lastEditor: 'T001',
    trainerId: 'T001',
    workoutPlanId: 'T001_20250515_101304',
    workoutPlanName: 'Upper Body Strength',
    workoutPlanPicture: 'https://example.com/workout_plan_pic1.jpg',
    workoutPlanTime: '20 minutes',
  },
  {
    clientId: 'C002',
    date: '16-05-2025',
    workoutName: 'Squats',
    exercises: [
      {
        name: 'Squats',
        sets: [
          { reps: '12', weight: '50kg' },
          { reps: '10', weight: '55kg' },
          { reps: '8', weight: '60kg' },
        ],
      },
      {
        name: 'Lunges',
        sets: [
          { reps: '10', weight: 'bodyweight' },
          { reps: '10', weight: 'bodyweight' },
          { reps: '8', weight: 'bodyweight' },
        ],
      },
    ],
    lastEditor: 'T002',
    trainerId: 'T002',
    workoutPlanId: 'T002_20250516_101305',
    workoutPlanName: 'Lower Body Blast',
    workoutPlanPicture: 'https://example.com/workout_plan_pic2.jpg',
    workoutPlanTime: '25 minutes',
  },
  {
    clientId: 'C002',
    date: '18-05-2025',
    workoutName: 'Core & Cardio',
    exercises: [
      {
        name: 'Planks',
        sets: [{ reps: '3 x 60 seconds', weight: 'bodyweight' }],
      },
      {
        name: 'Mountain Climbers',
        sets: [
          { reps: '30', weight: 'bodyweight' },
          { reps: '30', weight: 'bodyweight' },
        ],
      },
      {
        name: 'Bicycle Crunches',
        sets: [
          { reps: '25', weight: 'bodyweight' },
          { reps: '25', weight: 'bodyweight' },
        ],
      },
    ],
    lastEditor: 'T001',
    trainerId: 'T001',
    workoutPlanId: 'T001_20250518_101306',
    workoutPlanName: 'Core & Cardio Blast',
    workoutPlanPicture: 'https://example.com/workout_plan_pic3.jpg',
    workoutPlanTime: '30 minutes',
  },
];

const getWeekDays = (startOfWeek: dayjs.Dayjs) =>
  Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, 'day'));

interface WorkoutPlansProps {
  navigation: any;
  clientId: string;
}

const WorkoutPlans = ({ navigation, route }: any) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(dayjs().startOf('isoWeek'));
  const { clientId } = route.params;

  const [selectedDate, setSelectedDate] = useState(dayjs());
  const handlePreviousWeek = () => {
    setCurrentWeekStart((prev) => prev.subtract(1, 'week'));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart((prev) => prev.add(1, 'week'));
  };

  const isTotay = () => {};
  const weekDays = getWeekDays(currentWeekStart);

  return (
    <SafeAreaView style={tw`flex-1 bg-black`}>
      <View className="h-4 rounded-b-3xl bg-header_bg" />
      {/* Sticky Header */}
      <View style={tw`bg-header_bg p-4 flex-row justify-between items-center`}>
        <TouchableOpacity onPress={handlePreviousWeek} style={tw`p-2`}>
          <Ionicons name="chevron-back" size={28} color="white" />
        </TouchableOpacity>

        <Text style={tw`text-white text-lg font-bold`}>
          {currentWeekStart.format('MMM D')} - {currentWeekStart.add(6, 'day').format('MMM D')}
        </Text>

        <TouchableOpacity onPress={handleNextWeek} style={tw`p-2`}>
          <Ionicons name="chevron-forward" size={28} color="white" />
        </TouchableOpacity>
      </View>
      <View>

      <FlatList
        data={weekDays}
        keyExtractor={(item) => item.format('YYYY-MM-DD')}
        horizontal
        renderItem={({ item }) => (
          <TouchableOpacity
            key={item.format('YYYY-MM-DD')}
            style={tw`mx-1 h-16 w-12 items-center justify-center rounded-xl ${
              dayjs(item).isSame(selectedDate, 'day')
                ? 'bg-blue-400'
                : dayjs().isSame(item, 'day')
                  ? 'border-2 border-white bg-black'
                  : item.isoWeekday() === 7 ? 'bg-red-500' : 'border border-gray-700 bg-black'
            }`}
            onPress={() => setSelectedDate(item)}>

            <Text className="text-white">{item.format('ddd')}</Text>
            <Text className="text-white">{item.format('D')}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={tw`pb-0 px-4`}
        />
        </View>

      <WorkoutDayCard
        date={selectedDate}
        workoutPlans={dummyWorkoutPlans}
        navigation={navigation}
        clientId={clientId}
      />
    </SafeAreaView>
  );
};

export default WorkoutPlans;
