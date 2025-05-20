import dayjs from 'dayjs';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import tw from 'twrnc';

const toDate = (dateStr: string): Date => {
  const [day, month, year] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const isSameDay = (d1: Date, d2: Date): boolean =>
  d1.getFullYear() === d2.getFullYear() &&
  d1.getMonth() === d2.getMonth() &&
  d1.getDate() === d2.getDate();

const isPast = (d1: Date, d2: Date): boolean => {
  return dayjs(d1).isBefore(dayjs(d2), 'day');
};

const WorkoutDayCard = ({ date, workoutPlans, clientId, navigation }: any) => {
  const isSunday = date.day() === 0;
  const workout = workoutPlans.find((plan: any) => isSameDay(toDate(plan.date), date.toDate()));

  const totalSets = workout
    ? workout.exercises.reduce((sum: number, ex: any) => sum + ex.sets.length, 0)
    : 0;

  const handleNavigate = () => {
    navigation.navigate('Assign Plan', {
      plan: workout || null,
      planType: 'workout',
      clientId,
      selectedDate: date.format('YYYY-MM-DD'),
    });

    console.log(date.format('DD-MM-YYYY'));
  };

  return (
    <View style={tw`flex-1 p-4`}>
      <View style={tw`flex-1 bg-[#151619] rounded-2xl p-6 justify-center`}>
        {workout ? (
          <View style={tw`items-center`}>
            <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text>
            <Image
              source={{ uri: workout.workoutPlanPicture ? workout.workoutPlanPicture : 'https://www.eatthis.com/wp-content/uploads/sites/4/2023/03/dumbbell-triceps-exercise.jpg?quality=82&strip=1&w=1920'}}
              style={tw`w-96 h-96 rounded-xl mb-4`}
              resizeMode="cover"
            />

            <Text style={tw`text-white font-bold text-xl mb-2`}>{workout.workoutName}</Text>
            <Text style={tw`text-neutral-300 text-base mb-6`}>Total sets: {totalSets}</Text>

            {!isPast(date.toDate(), new Date()) && (
              <TouchableOpacity
                style={tw`bg-red-600 px-6 py-3 rounded-xl`}
                onPress={handleNavigate}>
                <Text style={tw`text-white font-semibold text-base`}>Re-assign Plan</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : isSunday ? (
          <View style={tw`flex-1 justify-center items-center`}>
            <Text style={tw`text-neutral-400 text-base mb-1`}>{date.format('dddd, MMM D')}</Text>
            <Text style={tw`text-yellow-400 font-bold text-xl`}>Rest Day</Text>
          </View>
        ) : (
          <View style={tw`flex-1 justify-center items-center`}>
            <Text style={tw`text-neutral-400 text-base mb-4`}>{date.format('dddd, MMM D')}</Text>
            <Text style={tw`text-white text-base mb-4`}>No Workout Assigned</Text>
            {isPast(date.toDate(), new Date()) ? ( <Text style={tw`text-white text-base mb-4`}>You can't Assign workouts for the past</Text>) : (
            <TouchableOpacity style={tw`bg-blue-600 px-6 py-3 rounded-xl`} onPress={handleNavigate}>
              <Text style={tw`text-white font-semibold text-base`}>Assign Workout</Text>
            </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default WorkoutDayCard;
