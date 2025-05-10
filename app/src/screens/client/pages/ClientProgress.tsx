import { Entypo, FontAwesome } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { View, Text, Dimensions, TouchableOpacity, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import AddWeightPopup from '../components/AddWeightPopup';
import Weekcalender from '../components/Weekcalender';
import DietMacroProgress from '../components/DietMacroProgress';
import DailyDietProgress from '../components/DailyDietProgress';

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
const ClientProgress = ({ navigation }: any) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [weight, setWeight] = useState(75);
  return (
    <ScrollView className="flex-1 bg-black">
      <View className="mb-4 flex-1 rounded-b-3xl bg-header_bg px-4 pb-6 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>
        <View className="mb-4 flex-row items-center justify-between">
          <Text className=" text-4xl font-bold text-white">Progress</Text>
          <View className="flex-row items-center gap-4 space-x-4">
            <TouchableOpacity className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
              onPress={() => navigation.navigate('ClientAchievements')}>
              <Entypo name="trophy" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
              onPress={() => setIsModalVisible(true)}>
              <Text className="text-3xl text-white">+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View className="mb-4 px-4">
        <Text className="mb-2 text-lg font-semibold text-white">Weight Progress</Text>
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
          <View className="mt-4 flex-row justify-around">
            <View className="flex rounded-3xl bg-[#151619] px-6 py-4">
              <Text className="text-lg text-white">Weight Loss Goal:</Text>
              <Text className="text-2xl font-bold text-white">60 kg</Text>
            </View>
            <View className="flex rounded-3xl bg-[#151619] px-6 py-4">
              <Text className="text-lg text-white">Current Weight:</Text>
              <Text className="text-2xl font-bold text-white">{weight} kg</Text>
            </View>
          </View>
        </View>

        <View className="mt-4 px-4">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-white">This Week</Text>
            <Text className="text-sm text-gray-400">View full history</Text>
          </View>
        </View>
        <View className="mb-4 flex justify-between rounded-3xl bg-gray-90 px-4 px-4 py-3 gap-2">
          <Weekcalender />
          <View className="h-px w-full bg-gray-400 my-2" />
          <DailyDietProgress />
          <DietMacroProgress />
        </View>
      </View>
      {isModalVisible && (
        <AddWeightPopup
          onClose={() => setIsModalVisible(false)}
          onAdd={(weight: number) => setWeight(weight)}
        />
      )}
    </ScrollView>
  );
};

export default ClientProgress;
