import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { doc, getDoc } from 'firebase/firestore';
import { Dumbbell } from 'lucide-react-native';
import { useCallback, useContext, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { db } from '~/firebase/firebaseConfig';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import Svg, { SvgProps, Path } from "react-native-svg"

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

  const DumbleSvg = (props: SvgProps) => (
  <Svg
    {...props}
    
    width={120}
    height={120}
    viewBox="0 0 500.462 500.462"
  >
    <Path fill={'#393C43'} d="m500.462 155.514-46.742-46.743 1.954-1.954c8.279-8.279 12.837-19.284 12.837-30.99 0-11.707-4.558-22.711-12.837-30.99-17.091-17.101-44.904-17.091-61.986 0l-1.95 1.95L344.995.043l-48.139 48.139-42.168-42.168-62.058 62.058 88.91 88.912-124.63 124.625-88.881-88.936-62.058 62.058 42.169 42.171L0 345.038l46.74 46.74-1.952 1.952c-17.087 17.091-17.087 44.899 0 61.986 8.543 8.548 19.769 12.817 30.99 12.817 11.226 0 22.452-4.269 30.995-12.817l1.952-1.952 46.654 46.654 48.216-48.059 42.178 42.179 61.986-61.986-88.881-88.936 124.644-124.648 88.91 88.912 62.063-62.063-42.169-42.168 48.136-48.135zM407.611 58.76c9.413-9.409 24.726-9.418 34.139 0 9.409 9.413 9.409 24.721 0 34.135l-1.952 1.952-17.07-17.067-17.068-17.07 1.951-1.95zm-62.616-30.871 32.819 32.82-.002.002 30.993 30.99 63.81 63.813-34.212 34.212-63.813-63.81-63.812-63.811 34.217-34.216zM92.851 441.793c-9.409 9.413-24.721 9.413-34.139 0-9.409-9.409-9.409-24.726 0-34.139l1.952-1.952 34.139 34.139-1.952 1.952zm62.548 30.798-32.75-32.75-61.986-61.986-32.817-32.817 34.216-34.211 127.606 127.611-34.269 34.153zm124.514-40.038-34.139 34.139-28.233-28.234.002-.002-77.743-77.74L33.817 254.731l34.212-34.212 104.002 104.075 32.883 32.987.041-.041 74.958 75.013zm-74.958-102.868-17.064-17.075-17.04-17.096 124.611-124.606 17.07 17.067 17.069 17.069-124.646 124.641zm261.694-83.868-34.216 34.216-74.987-74.989.002-.002-30.993-30.99-105.979-105.98 34.212-34.212 28.246 28.245-.001.001 77.736 77.733 105.98 105.978z" />
  </Svg>
)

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
                      <Text className="mb-2 text-xl font-bold text-white">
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
                              <View key={setIndex} style={tw`flex-row justify-center `}>
                                <Text className="mr-2 text-lg font-semibold text-white">
                                  {setIndex + 1}
                                </Text>
                                <View className="flex-row gap-2">
                                  {set.weight !== undefined && (
                                    <Text className="rounded-lg min-w-24 text-center bg-[#111214] px-4 py-1 text-lg font-base text-white">
                                      {set.weight} Kg
                                    </Text>
                                  )}
                                  {set.reps !== undefined && (
                                    <Text className="rounded-lg min-w-24 text-center bg-[#111214] px-4 py-1 text-lg font-base text-white">
                                      {set.reps} reps
                                    </Text>
                                  )}
                                  {set.time !== undefined && (
                                    <Text className="rounded-lg min-w-24 text-center bg-[#111214] px-4 py-1 text-lg font-base text-white">
                                      {set.time} sec
                                    </Text>
                                  )}
                                </View>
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
        )  : (
          <View className="mt-10 flex-1 items-center justify-between">
            {/* <Dumbbell color={'#393C43'} size={102} /> */}
            <View className='flex mt-16 jusitfy-center gap-4 items-center'>  
              <DumbleSvg/>
              <Text className="mb-4 text-3xl text-[#393C43]">Not yet assigned</Text>
            </View>
            {isPast(date.toDate(), new Date()) ? (
              <Text style={tw`text-white text-base mb-4`}>
                You can't assign workouts for the past
              </Text>
           
            ) : (
              <TouchableOpacity
                style={tw`bg-[#FD5555] px-6 py-3 rounded-xl w-full mt-2`}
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
