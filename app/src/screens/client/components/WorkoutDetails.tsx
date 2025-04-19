import {
  View,
  Text,
  Animated,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const screenWidth = Dimensions.get('window').width;

const weightData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      data: [72, 73.5, 72.8, 74, 75.5, 74.8],
      color: () => 'red', // Line color
    },
  ],
};

const WorkoutDetails = ({ translateY, hideModelPanel, workoutData }: any) => {

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        transform: [{ translateY }],
        backgroundColor: '#111214',
        zIndex: 10,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        overflow: 'hidden',
      }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        className="px-4 pt-12"
        showsVerticalScrollIndicator={false}>
        <Text className="mb-6 text-center text-2xl font-bold text-white">{workoutData.name}</Text>

        <View className="mb-6 flex-row justify-center gap-4">
          <Image
            source={require('~/constants/images/db-muscle.png')}
            className="h-96 w-96"
            resizeMode="contain"
          />
        </View>

        <Text className="mb-2 text-lg font-semibold text-white">Muscles worked</Text>
        <View className="mb-6 flex-row justify-start gap-24 rounded-xl bg-gray-90 p-4 py-6">
          <View>
            <Text className="text-xl font-bold text-white">Primary</Text>
            <Text className="mt-1 text-gray-400 font-semibold">Upper Chest{'\n'}Deltoids</Text>
          </View>
          <View>
            <Text className="text-xl font-bold text-white">Secondary</Text>
            <Text className="mt-1 text-gray-400 font-semibold">Triceps</Text>
          </View>
        </View>

        <Text className="mb-2 text-lg font-semibold text-white">Progressive Overload</Text>
        <View className="rounded-xl bg-gray-90 p-4">
          <View className="mb-4 flex-row justify-between">
            <TouchableOpacity className="rounded-full bg-[#3a3a3a] px-4 py-1">
              <Text className="text-sm text-white">Weekly</Text>
            </TouchableOpacity>
            <TouchableOpacity className="rounded-full bg-red-500 px-4 py-1">
              <Text className="text-sm text-white">Monthly</Text>
            </TouchableOpacity>
          </View>

          <LineChart
            data={weightData}
            width={screenWidth - 68}
            height={200}
            chartConfig={{
              backgroundColor: 'white',
              backgroundGradientFrom: '#1f1f1f',
              backgroundGradientTo: '#1f1f1f',
              decimalPlaces: 1,
              color: () => 'red',
              labelColor: () => 'white',
              style: { borderRadius: 10 },
              propsForDots: {
                r: '5',
                strokeWidth: '2',
                stroke: 'white',
              },
            }}
            style={{ marginTop: 10, borderRadius: 10 }}
            bezier
          />
        </View>
      </ScrollView>

      {/* Close Button (slightly overflowing bottom) */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 70,
        }}>
        <TouchableOpacity
          className="mx-4 mt-2 rounded-full bg-red-500 py-4"
          onPress={hideModelPanel}>
          <Text className="text-center text-xl font-semibold text-white">Close</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default WorkoutDetails;
