// CaloriesAndMacrosProgress.tsx
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { getCaloriesBurned } from '~/api/client/caloriesBurned';
import { getMeals } from '../../../../api/client/meals';
import { db } from '../../../../firebase/firebaseConfig';
import DietMacroProgress from './DietMacroProgress';
import Weekcalender from './Weekcalender';

interface CaloriesAndMacrosProgressProps {
  clientId: string;
}

const CaloriesAndMacrosProgress = ({ clientId }: CaloriesAndMacrosProgressProps) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [macros, setMacros] = useState({ carbs: 0, fat: 0, protein: 0 });
  const [goals, setGoals] = useState({ carbs: 0, fat: 0, protein: 0 });
  const [caloriesEaten, setCaloriesEaten] = useState(0);
  const [caloriesGoal, setCaloriesGoal] = useState(0);
  const [caloriesBurned, setCaloriesBurned] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!clientId) return;

        // Fetch calories burned
        const burned = await getCaloriesBurned(clientId, selectedDate);
        setCaloriesBurned(burned);

        const meals = await getMeals(clientId, selectedDate);
        console.log(selectedDate, clientId);
        if (meals) {
          let totalMacros = { carbs: 0, fat: 0, protein: 0 };
          let totalCalories = 0;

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

        const clientDoc = await getDoc(doc(db, 'Clients', clientId));
        if (clientDoc.exists()) {
          const clientData = clientDoc.data();
          if (clientData.goals?.macros) setGoals(clientData.goals.macros);
          if (clientData.goals?.dailyCalories) setCaloriesGoal(clientData.goals.dailyCalories);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [selectedDate, clientId]);

  return (
    <View className="mb-4 px-4">
      <View className="mt-4 px-4">
        <View className="mb-3 flex-row items-center justify-between">
          <Text className="text-base font-semibold text-white">This Week</Text>
          {/* <Text className="text-sm text-gray-400">View full history</Text> */}
        </View>
      </View>
      <View className="mb-4 flex justify-between gap-2 rounded-3xl bg-gray-90 px-4 py-3">
        <Weekcalender onDateSelect={setSelectedDate} />
        <View className="my-2 h-px w-full bg-gray-400" />
        <DietMacroProgress
          macros={macros}
          goals={goals}
          caloriesEaten={caloriesEaten}
          caloriesGoal={caloriesGoal}
          caloriesBurned={caloriesBurned}
        />
      </View>
    </View>
  );
};

export default CaloriesAndMacrosProgress;
