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

const WorkoutDayCard = ({ date, workoutPlans, clientId, navigation }: any) => {
  const isSunday = date.day() === 0;
  const workout = workoutPlans.find((plan) => isSameDay(toDate(plan.date), date.toDate()));

  const totalSets = workout
    ? workout.exercises.reduce((sum: number, ex: any) => sum + ex.sets.length, 0)
    : 0;

  const handleNavigate = () => {
    if (workout) {
      navigation.navigate('Assign Plan', {
        plan: workout,
        planType: 'workout',
        clientId,
        selectedDate: date.format('YYYY-MM-DD'),
      });
    } else {
      navigation.navigate('Assign Plan', {
        plan: null,
        planType: 'workout',
        clientId,
        selectedDate: date.format('YYYY-MM-DD'),
      });
    }
    console.log(date.format('DD-MM-YYYY'));
  };

  return (
    <View style={tw`flex-row p-4 mb-3 bg-neutral-800 rounded-lg items-center`}>
      {workout ? (
        <>
          <Image
            source={{ uri: workout.workoutPlanPicture }}
            style={tw`w-20 h-20 rounded-lg mr-4`}
            resizeMode="cover"
          />

          <View style={tw`flex-1 justify-center`}>
            <Text style={tw`text-neutral-400 text-sm mb-1`}>{date.format('dddd, MMM D')}</Text>
            <Text style={tw`text-white font-semibold text-lg mb-1`}>{workout.workoutName}</Text>
            <Text style={tw`text-neutral-300 text-sm`}>{`Total sets: ${totalSets}`}</Text>
          </View>

          <TouchableOpacity
            style={tw`bg-red-600 px-4 py-2 rounded-lg ml-4`}
            onPress={handleNavigate}>
            <Text style={tw`text-white font-semibold text-center`}>Re-assign Plan</Text>
          </TouchableOpacity>
        </>
      ) : isSunday ? (
        <View style={tw`flex-1 justify-center`}>
          <Text style={tw`text-neutral-400 text-sm mb-1`}>{date.format('dddd, MMM D')}</Text>
          <Text style={tw`text-yellow-400 font-medium text-center`}>Rest Day</Text>
        </View>
      ) : (
        <View style={tw`flex-1 justify-center`}>
          <Text style={tw`text-neutral-400 text-sm mb-2`}>{date.format('dddd, MMM D')}</Text>
          <TouchableOpacity style={tw`bg-blue-600 p-3 rounded-lg`} onPress={handleNavigate}>
            <Text style={tw`text-white text-center font-semibold`}>Assign Workout</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default WorkoutDayCard;
