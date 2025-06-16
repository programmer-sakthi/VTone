import React, { useContext, useEffect } from 'react';
import dayjs from 'dayjs';
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import tw from 'twrnc';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { Dumbbell } from 'lucide-react-native';

const isPast = (d1: Date, d2: Date): boolean => {
  return dayjs(d1).isBefore(dayjs(d2), 'day');
};

const WorkoutDayCard = ({
  date, // dayjs object
  clientId,
  planEntry, // { date: string, workoutPlanId: string, exercises: Exercise[] } | null
  navigation,
}: any) => {
  const isSunday = date.day() === 0;
  const { workoutPlans, clients } = useContext(TrainerContext);

  // Find the client data to get workoutPlanIdList
  const clientData = clients.find((client) => client.id === clientId);
  const workoutPlanEntry = clientData?.workoutPlanIdList?.find(
    (entry) => entry.date === date.format('YYYY-MM-DD')
  );

  // Find the workout plan details using workoutPlanId from planEntry
  const workout =
    planEntry && planEntry.workoutPlanId
      ? workoutPlans.find((plan: any) => plan.workoutPlanId === planEntry.workoutPlanId)
      : null;
useEffect(() => {
  console.log(workout)
}, [workout]);
  const handleNavigate = () => {
    navigation.navigate('Client Workout Plan', {
      clientId,
      selectedDate: date.format('YYYY-MM-DD'),
      workoutPlanId: workoutPlanEntry?.workoutPlanId || null,
      exercises: workoutPlanEntry?.exercises || [],
      isExisting: !!workoutPlanEntry, // Flag to indicate if this is an existing plan
    });
  };

  return (
    <View style={tw`flex-1 p-4`}>
      <View style={tw`flex-1 rounded-2xl p-6 justify-center`}>
        {workout ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={tw`items-center`}>
              <View style={tw`relative items-center`}>

              {/* <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text> */}
              <Image
                source={{
                  uri:
                  workout.workoutPlanPicture ||
                  'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920',
                }}
                className='w-96 h-52 rounded-3xl mb-4'
                resizeMode="cover"
                />
              <Text className='text-white font-bold text-2xl mb-2 absolute left-4 bottom-4'>{workout.workoutPlanName}</Text>
                </View>

              {workoutPlanEntry?.exercises && workoutPlanEntry.exercises.length > 0 ? (
                <View style={tw`w-full mb-6`}>
                  <Text style={tw`text-white font-semibold text-lg mb-4`}>Exercises:</Text>
                  {workoutPlanEntry.exercises.map((exercise, index) => (
                    <View key={index} className='bg-gray-90 rounded-2xl p-4 mb-3'>
                      <Text className='text-white font-semibold text-2xl mb-2'>
                        {exercise.workoutName}
                      </Text>
                      <View className='flex-1 flex-row justify-between items-center gap-4'>
                        <Image
                          source={{
                            uri:
                              exercise.exercisePicture ||
                              'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920',
                          }}
                          className='w-32 h-32 rounded-xl mb-2'
                          resizeMode="cover"
                          style={{borderRadius: 16}}
                        />
                        {exercise.sets && exercise.sets.length > 0 ? (
                          <View className='flex-1 gap-2'>
                            {exercise.sets.map((set, setIndex) => (
                              <View
                                key={setIndex}
                                style={tw`flex-row justify-around items-center`}>
                                <Text className='text-white bg-[#111214] py-2 rounded-lg px-4 text-lg font-semibold'>{set.weight} Kg</Text>
                                <Text className='text-white bg-[#111214] py-2 rounded-lg px-4 text-lg font-semibold'>
                                  {set.reps} reps
                                </Text>
                              </View>
                            ))}
                          </View>
                        ) : (
                          <Text style={tw`text-neutral-400`}>No sets defined</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={tw`text-neutral-400 text-base mb-6`}>No exercises defined</Text>
              )}
              {!isPast(date.toDate(), new Date()) &&
              <TouchableOpacity
                style={tw`bg-red-500 px-6 py-3 rounded-xl w-full`}
                onPress={handleNavigate}>
                <Text style={tw`text-white font-semibold text-base text-center`}>Edit Plan</Text>
              </TouchableOpacity>
}
            </View>
          </ScrollView>
        ) : isSunday ? (
          <View style={tw`flex-1 justify-center items-center`}>
            <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text>
            <Text style={tw`text-yellow-400 font-bold text-xl`}>Rest Day</Text>
          </View>
        ) : (
          <View style={tw`flex-1 justify-center items-center`}>
            <Dumbbell color={'#393C43'}  size={103}/>
            <Text className='text-[#393C43] text-3xl mb-4'>No Workout Assigned</Text>
            {isPast(date.toDate(), new Date()) ? (
              <Text style={tw`text-white text-base mb-4`}>
                You can't Assign workouts for the past
              </Text>
            ) : (
              <TouchableOpacity
                style={tw`bg-red-500 px-6 py-3 rounded-xl w-full mt-2`}
                onPress={handleNavigate}>
                <Text style={tw`text-white font-semibold text-base text-center`}>
                  Assign Workout
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default WorkoutDayCard;
