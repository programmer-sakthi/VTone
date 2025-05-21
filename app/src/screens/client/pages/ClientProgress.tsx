import { Entypo, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Dimensions, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { getMeals } from '../../../api/client/meals';
import { db } from '../../../firebase/firebaseConfig';
import AddWeightPopup from '../components/AddWeightPopup';
import DietMacroProgress from '../components/DietMacroProgress';
import Weekcalender from '../components/Weekcalender';
import WeightLossTracker from '../components/WeightLossTrackerWithDetails';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const screenWidth = Dimensions.get('window').width;

const weightData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [
    {
      data: [72, 73.5, 72.8, 74, 75.5, 74.8],
      color: () => 'red',
    },
  ],
};

const ClientProgress = ({ navigation }: any) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [weight, setWeight] = useState(75);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [macros, setMacros] = useState({ carbs: 0, fat: 0, protein: 0 });
  const [goals, setGoals] = useState({ carbs: 0, fat: 0, protein: 0 });
  const [caloriesEaten, setCaloriesEaten] = useState(0);
  const [caloriesGoal, setCaloriesGoal] = useState(0);
  const [clientId, setClientId] = useState<string>('');

  useEffect(() => {
    const fetchClientId = async () => {
      const id = await AsyncStorage.getItem('userId');
      if (id) {
        setClientId(id);
      }
    };
    fetchClientId();
  }, []);

  useEffect(() => {
    const fetchMacrosAndGoals = async () => {
      try {
        if (!clientId) return;

        // Fetch meals for the selected date
        const meals = await getMeals(clientId, selectedDate);
        if (meals) {
          let totalMacros = { carbs: 0, fat: 0, protein: 0 };
          let totalCalories = 0;

          // Sum up macros and calories from all meals
          Object.values(meals).forEach((mealItems) => {
            mealItems.forEach((item) => {
              totalMacros.carbs += item.carbs;
              totalMacros.fat += item.fat;
              totalMacros.protein += item.protein;
              totalCalories += item.calories || 0;
            });
          });

          setMacros(totalMacros);
          setCaloriesEaten(totalCalories);
        } else {
          setMacros({ carbs: 0, fat: 0, protein: 0 });
          setCaloriesEaten(0);
        }

        // Fetch goals
        const clientDoc = await getDoc(doc(db, 'Clients', clientId));
        if (clientDoc.exists()) {
          const clientData = clientDoc.data();
          if (clientData.goals?.macros) {
            setGoals(clientData.goals.macros);
          }
          if (clientData.goals?.dailyCalories) {
            setCaloriesGoal(clientData.goals.dailyCalories);
          }
        }
      } catch (error) {
        console.error('Error fetching macros and goals:', error);
      }
    };

    fetchMacrosAndGoals();
  }, [selectedDate, clientId]);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
  };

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
            <TouchableOpacity
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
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
        <WeightLossTracker />

        <View className="mt-4 px-4">
          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-semibold text-white">This Week</Text>
            <Text className="text-sm text-gray-400">View full history</Text>
          </View>
        </View>
        <View className="mb-4 flex justify-between gap-2 rounded-3xl bg-gray-90 px-4 px-4 py-3">
          <Weekcalender onDateSelect={handleDateSelect} />
          <View className="my-2 h-px w-full bg-gray-400" />
          <DietMacroProgress
            macros={macros}
            goals={goals}
            caloriesEaten={caloriesEaten}
            caloriesGoal={caloriesGoal}
            caloriesBurned={0}
          />
        </View>
      </View>
      {isModalVisible && (
        <AddWeightPopup
          onClose={() => setIsModalVisible(false)}
          onAdd={(weight: number) => setWeight(weight)}
          clientId={clientId}
        />
      )}
    </ScrollView>
  );
};

export default ClientProgress;
