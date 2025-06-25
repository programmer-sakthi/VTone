import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { doc, getDoc } from 'firebase/firestore';
import { Dumbbell } from 'lucide-react-native';
import { useCallback, useContext, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { db } from '~/firebase/firebaseConfig';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

const isPast = (d1: Date, d2: Date): boolean => {
  return dayjs(d1).isBefore(dayjs(d2), 'day');
};

const WorkoutDayCard = ({
  date, // dayjs object
  clientId,
  navigation,
}: any) => {
  const isSunday = date.day() === 0;
  const { workoutPlans } = useContext(TrainerContext);

  const [assignedWorkout, setAssignedWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const fetchAssignedWorkout = async () => {
        setLoading(true);
        try {
          const dateStr = date.format('YYYY-MM-DD');
          const assignedWorkoutRef = doc(db, 'Clients', clientId, 'AssignedWorkouts', dateStr);
          const assignedWorkoutDoc = await getDoc(assignedWorkoutRef);

          if (assignedWorkoutDoc.exists()) {
            setAssignedWorkout(assignedWorkoutDoc.data());
          } else {
            setAssignedWorkout(null);
          }
        } catch (error) {
          console.error('Error fetching assigned workout:', error);
          setAssignedWorkout(null);
        } finally {
          setLoading(false);
        }
      };

      fetchAssignedWorkout();
    }, [clientId, date])
  );

  const workout = assignedWorkout?.workoutPlanId
    ? workoutPlans.find((plan: any) => plan.workoutPlanId === assignedWorkout.workoutPlanId)
    : null;

  const handleNavigate = () => {
    navigation.navigate('Client Workout Plan', {
      clientId,
      selectedDate: date.format('YYYY-MM-DD'),
      workoutPlanId: assignedWorkout?.workoutPlanId || null,
      exercises: assignedWorkout?.exercises || [],
      isExisting: !!assignedWorkout,
    });
  };

  if (loading) {
    return (
      <View style={tw`flex-1 p-4`}>
        <View style={tw`flex-1 bg-[#151619] rounded-2xl p-6 justify-center items-center`}>
          <Text style={tw`text-white`}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={tw`flex-1 `}>
      <View style={tw`flex-1 rounded-2xl p-6 justify-center`}>
        {workout ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={tw`items-center`}>
              <View style={tw`relative items-center`}>
                <Image
                  source={{
                    uri:
                      workout.workoutPlanPicture ||
                      'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920',
                  }}
                  className="mb-4 h-52 w-96 rounded-3xl"
                  resizeMode="cover"
                />
                <Text className="absolute bottom-4 left-4 mb-2 text-2xl font-bold text-white">
                  {workout.workoutPlanName}
                </Text>
              </View>

              {assignedWorkout?.exercises && assignedWorkout.exercises.length > 0 ? (
                <View style={tw`w-full mb-6`}>
                  <Text style={tw`text-white font-semibold text-lg mb-4`}>Exercises:</Text>
                  {assignedWorkout.exercises.map((exercise: any, index: number) => (
                    <View key={index} className="mb-3 rounded-2xl bg-gray-90 p-4">
                      <Text className="mb-2 text-xl font-normal text-white">
                        {exercise.workoutName || exercise.exerciseId}
                      </Text>
                      <View className="flex-1 flex-row items-center justify-between gap-4">
                        <Image
                          source={{
                            uri:
                              exercise.exercisePicture ||
                              'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920',
                          }}
                          className="mb-2 h-28 w-28 rounded-xl"
                          resizeMode="cover"
                          style={{ borderRadius: 16 }}
                        />
                        {exercise.sets && exercise.sets.length > 0 ? (
                          <View className="flex-1 gap-2">
                            {exercise.sets.map((set: any, setIndex: number) => (
                              <View key={setIndex} style={tw`flex-row justify-around items-center`}>
                                <Text className="mr-2 text-lg font-semibold text-white">
                                  {setIndex + 1}
                                </Text>
                                {set.weight !== undefined && (
                                  <Text className="rounded-lg bg-[#111214] px-2 py-1 text-lg font-semibold text-white">
                                    {set.weight} Kg
                                  </Text>
                                )}
                                {set.reps !== undefined && (
                                  <Text className="rounded-lg bg-[#111214] px-2 py-1 text-lg font-semibold text-white">
                                    {set.reps} reps
                                  </Text>
                                )}
                                {set.time !== undefined && (
                                  <Text className="rounded-lg bg-[#111214] px-2 py-1 text-lg font-semibold text-white">
                                    {set.time} sec
                                  </Text>
                                )}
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

              {!isPast(date.toDate(), new Date()) && (
                <TouchableOpacity
                  style={tw`bg-red-500 px-6 py-3 rounded-xl w-full`}
                  onPress={handleNavigate}>
                  <Text style={tw`text-white font-semibold text-base text-center`}>Edit Plan</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        ) : isSunday ? (
          <View style={tw`flex-1 justify-center items-center`}>
            <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text>
            <Text style={tw`text-yellow-400 font-bold text-xl`}>Rest Day</Text>
          </View>
        ) : (
          <View style={tw`flex-1 justify-center items-center`}>
            <Dumbbell color={'#393C43'} size={103} />
            <Text className="mb-4 text-3xl text-[#393C43]">No Workout Assigned</Text>
            {isPast(date.toDate(), new Date()) ? (
              <Text style={tw`text-white text-base mb-4`}>
                You can't assign workouts for the past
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
