import dayjs from 'dayjs';
import { doc, getDoc } from 'firebase/firestore';
import { Dumbbell } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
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
  planEntry, // { date: string, workoutPlanId: string, exercises: Exercise[] } | null
  navigation,
}: any) => {
  const isSunday = date.day() === 0;
  const { workoutPlans, clients } = useContext(TrainerContext);
  const [assignedWorkout, setAssignedWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedWorkout = async () => {
      try {
        const dateStr = date.format('YYYY-MM-DD');
        const assignedWorkoutRef = doc(db, 'Clients', clientId, 'AssignedWorkouts', dateStr);
        const assignedWorkoutDoc = await getDoc(assignedWorkoutRef);

        if (assignedWorkoutDoc.exists()) {
          setAssignedWorkout(assignedWorkoutDoc.data());
        } else {
          x;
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
  }, [clientId, date]);

  // Find the workout plan details using workoutPlanId from assignedWorkout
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
    <View style={tw`flex-1 p-4`}>
      <View style={tw`flex-1 rounded-2xl p-6 justify-center`}>
        {workout ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={tw`items-center`}>
              <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text>
              <Image
                source={{
                  uri:
                    workout.workoutPlanPicture ||
                    'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920',
                }}
                style={tw`w-96 h-48 rounded-xl mb-4`}
                resizeMode="cover"
              />
              <Text style={tw`text-white font-bold text-xl mb-2`}>{workout.workoutPlanName}</Text>

              {/* Display exercises with sets and reps */}
              {assignedWorkout?.exercises && assignedWorkout.exercises.length > 0 ? (
                <View style={tw`w-full mb-6`}>
                  <Text style={tw`text-white font-semibold text-lg mb-4`}>Exercises:</Text>
                  {assignedWorkout.exercises.map((exercise: any, index: number) => (
                    <View key={index} style={tw`bg-[#1E2024] rounded-xl p-4 mb-3`}>
                      <Text style={tw`text-white font-semibold text-base mb-2`}>
                        {exercise.exerciseId}
                      </Text>
                      {exercise.sets && exercise.sets.length > 0 ? (
                        <View>
                          {exercise.sets.map((set: any, setIndex: number) => (
                            <View
                              key={setIndex}
                              style={tw`flex-row justify-between items-center mb-1 bg-[#2A2D35] rounded-lg p-2`}>
                              <Text style={tw`text-neutral-300`}>Set {setIndex + 1}</Text>
                              <Text style={tw`text-neutral-300`}>
                                {set.reps ? `${set.reps} reps` : ''}
                                {set.weight ? ` × ${set.weight} kg` : ''}
                                {set.time ? ` × ${set.time} sec` : ''}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <Text style={tw`text-neutral-400`}>No sets defined</Text>
                      )}
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={tw`text-neutral-400 text-base mb-6`}>No exercises defined</Text>
              )}

              <TouchableOpacity
                style={tw`bg-yellow-600 px-6 py-3 rounded-xl w-full`}
                onPress={handleNavigate}>
                <Text style={tw`text-white font-semibold text-base text-center`}>Edit Plan</Text>
              </TouchableOpacity>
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
              <View>
                <Text style={tw`text-white text-base mb-4`}>
                  You can't Assign workouts for the past
                </Text>
                <Text style={tw`text-white text-base mb-4`}>
                  You can't Assign workouts for the past
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={tw`bg-blue-600 px-6 py-3 rounded-xl w-full`}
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
