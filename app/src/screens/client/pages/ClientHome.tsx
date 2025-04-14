import { View, Text, Image, ScrollView, Dimensions, Pressable } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Entypo, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import ClientProgress from '~/components/ClientProgress';

const screenWidth = Dimensions.get('window').width;

const weightData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      data: [70, 71, 69, 72, 71, 73],
      color: () => 'red',
      strokeWidth: 2,
    },
  ],
};

const Header = () => {
  return (
    <View className="bg-header_bg pt-8 pb-6">
      <View className="flex flex-row items-center justify-between px-6">
        <Text className="text-2xl font-bold text-white">Fitness</Text>
        <View className="flex flex-row items-center space-x-4 gap-4">
          <MaterialCommunityIcons
            name="bell-ring-outline"
            size={24}
            color="white"
            className="p-3 rounded-xl bg-gray-500"
          />
          <MaterialIcons
            name="edit-note"
            size={24}
            color="white"
            className="p-3 rounded-xl bg-gray-500"
          />
        </View>
      </View>

      <View className="mt-4 flex flex-row items-center justify-between px-6">
        <View className="flex flex-row items-center space-x-4 gap-4">
          <Image
            source={{
              uri: 'https://media.istockphoto.com/id/512098356/photo/young-man-hiking-in-the-forest.jpg?s=612x612&w=0&k=20&c=IVoQXCucnPB3ieX0ptfFxnBK-cPCb6YgX4UhC9H9CAI=',
            }}
            className="h-20 w-20 rounded-3xl"
          />
          <View>
            <Text className="text-white text-lg font-semibold">Hello, Pramoth</Text>
            <Text className="text-gray-300">Your daily check-in</Text>
          </View>
        </View>
        <Text className="text-2xl text-white"><Entypo name="chevron-right" size={28} color="white" /></Text>
      </View>
    </View>
  );
};

export default function ClientHome({ navigation } : any) {
  return (
    <ScrollView className="h-full bg-black pt-6">
      <Header />

      <View className="mt-4 px-6">
        <ClientProgress />
      </View>

      <Pressable className="relative mt-6 px-6"
      onPress={() => navigation.navigate('WorkoutPlan')}
      >
        <Image
          source={{
            uri: 'https://sm.askmen.com/askmen_me/article/h/how-to-bui/how-to-build-the-best-weekly-workout-routine_crcb.jpg',
          }}
          className="h-80 w-full rounded-lg"
        />
        <View className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg bg-black/50" />
        <Text className="absolute bottom-4 left-6 text-3xl font-bold text-white">
          Chest & Triceps
        </Text>
      </Pressable>

      <Pressable className="relative mt-6 px-6">
        <Image
          source={{
            uri: 'https://www.beyond-nutrition.ae/wp-content/uploads/2023/03/meal-planning-notepad-food-assortment.jpg',
          }}
          className="h-80 w-full rounded-lg"
        />
        <View className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg bg-black/50" />
        <Text className="absolute bottom-4 left-6 text-3xl font-bold text-white">
          Your Diet Plan
        </Text>
      </Pressable>

      <View className="mb-10 mt-6 rounded-lg bg-gray-800 p-4 mx-6">
        <Text className="text-lg font-bold text-white">Progress</Text>
        <View className="mt-2 flex flex-row items-center justify-between">
          <Text className="text-gray-300">Weight Loss</Text>
          <View className="flex flex-row space-x-2">
            <Text className="text-gray-400">Weekly</Text>
            <Text className="font-bold text-red-500">Monthly</Text>
          </View>
        </View>

        <LineChart
          data={weightData}
          width={screenWidth - 48} // considering padding
          height={200}
          chartConfig={{
            backgroundColor: 'white',
            backgroundGradientFrom: '#100c08',
            backgroundGradientTo: '#2100c08',
            decimalPlaces: 1,
            color: () => 'red',
            labelColor: () => 'white',
            style: { borderRadius: 10 },
          }}
          style={{ marginTop: 10, borderRadius: 10 }}
        />
        <Text className="mt-2 text-center text-xs text-gray-400">May 2025</Text>
      </View>
    </ScrollView>
  );
}
