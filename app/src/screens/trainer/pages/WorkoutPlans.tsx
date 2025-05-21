import React, { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, FlatList, SafeAreaView } from 'react-native';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import tw from 'twrnc';
import { Ionicons } from '@expo/vector-icons';
import WorkoutDayCard from '../components/WorkoutDayCard';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

dayjs.extend(isoWeek);

const getWeekDays = (startOfWeek: dayjs.Dayjs) =>
  Array.from({ length: 7 }, (_, i) => startOfWeek.add(i, 'day'));

const WorkoutPlans = ({ navigation, route }: any) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(dayjs().startOf('isoWeek'));
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const { clientId } = route.params;

  // Get clientData from context
  const { clients } = useContext(TrainerContext);
  const clientData = clients.find((client: any) => client.id === clientId);

  // Get workoutPlanIdList from clientData
  const workoutPlanIdList: { date: string; workoutPlanId: string }[] = clientData?.workoutPlanIdList || [];

  // Find the workoutPlanId for the selected date
  const selectedPlanEntry = workoutPlanIdList.find(
    (entry) => dayjs(entry.date).isSame(selectedDate, 'day')
  );

  const handlePreviousWeek = () => {
    setCurrentWeekStart((prev) => prev.subtract(1, 'week'));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart((prev) => prev.add(1, 'week'));
  };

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
              onPress={() => setSelectedDate(item)}
            >
              <Text className="text-white">{item.format('ddd')}</Text>
              <Text className="text-white">{item.format('D')}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={tw`pb-0 px-4`}
        />
      </View>

      <WorkoutDayCard
        date={selectedDate}
        clientId={clientId}
        planEntry={selectedPlanEntry || null}
        navigation={navigation}
      />
    </SafeAreaView>
  );
};

export default WorkoutPlans;
