import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';
import { Pressable, Text, TextInput, TouchableOpacity, View, Modal } from 'react-native';
import { getTodayTotal, getWeeklyMealStats } from '~/api/client/getweekCaloriesData';
import { addMeal } from '~/api/client/meals';
import { addPoints } from '~/api/client/pointsService';
import { UserContext } from '~/context/ClientContext';

interface FoodItem {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
  unit?: string;
  calories?: number;
  carbs?: number;
  fat?: number;
  protein?: number;
}

interface AddMealPopupProps {
  onClose: () => void;
  onAdd: () => void;
  selectedFood: FoodItem | null;
  mealType: string;
  date: string;
}

interface NutritionInfo {
  baseUnit: string;
  baseAmount: number;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
}

const AddMealPopup = ({ onClose, onAdd, selectedFood, mealType, date }: AddMealPopupProps) => {
  const [quantity, setQuantity] = useState('');
  const [calculatedValues, setCalculatedValues] = useState({
    calories: 0,
    carbs: 0,
    fat: 0,
    protein: 0,
  });
  const [unitInfo, setUnitInfo] = useState<NutritionInfo | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [visible, setVisible] = useState(true);
  const { user } = useContext(UserContext);

  // Generic extraction: any unit after the number in 'Per X unit'
  const extractNutritionValues = (description: string): NutritionInfo | null => {
    // Match: Per <number> <unit> (unit can be multiple words, e.g., 'cup', 'tbsp', 'oz', 'pieces', 'serving', etc.)
    const unitMatch = description.match(/Per (\d+(?:\.\d+)?)\s*([a-zA-Z ]+?)\s*-/i);
    if (!unitMatch) return null;
    const baseAmount = parseFloat(unitMatch[1]);
    const baseUnit = unitMatch[2].trim();

    // Extract nutrition values
    const calories = description.match(/Calories: (\d+(?:\.\d+)?)kcal/)?.[1] || '0';
    const carbs = description.match(/Carbs: (\d+(?:\.\d+)?)g/)?.[1] || '0';
    const fat = description.match(/Fat: (\d+(?:\.\d+)?)g/)?.[1] || '0';
    const protein = description.match(/Protein: (\d+(?:\.\d+)?)g/)?.[1] || '0';

    return {
      baseUnit,
      baseAmount,
      calories: parseFloat(calories),
      carbs: parseFloat(carbs),
      fat: parseFloat(fat),
      protein: parseFloat(protein),
    };
  };

  useEffect(() => {
    if (selectedFood) {
      if (selectedFood.food_type === 'custom') {
        setUnitInfo({
          baseUnit: selectedFood.unit || '',
          baseAmount: 1,
          calories: selectedFood.calories || 0,
          carbs: selectedFood.carbs || 0,
          fat: selectedFood.fat || 0,
          protein: selectedFood.protein || 0,
        });
      } else {
        const nutritionInfo = extractNutritionValues(selectedFood.food_description);
        setUnitInfo(nutritionInfo);
      }
    }
  }, [selectedFood]);

  useEffect(() => {
    if (unitInfo && quantity) {
      const quantityNum = parseFloat(quantity) || 0;
      const multiplier = quantityNum / unitInfo.baseAmount;
      setCalculatedValues({
        calories: Math.round(unitInfo.calories * multiplier),
        carbs: Math.round(unitInfo.carbs * multiplier * 10) / 10,
        fat: Math.round(unitInfo.fat * multiplier * 10) / 10,
        protein: Math.round(unitInfo.protein * multiplier * 10) / 10,
      });
    }
  }, [quantity, unitInfo]);

  const handleSave = async () => {
    if (quantity.trim() === '' || !selectedFood || !unitInfo) return;

    try {
      setIsSaving(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('User ID not found');

      const mealData = {
        food_name: selectedFood.food_name,
        quantity: parseFloat(quantity),
        unit: unitInfo.baseUnit,
        calories: Math.round(calculatedValues.calories),
        protein: Math.round(calculatedValues.protein * 10) / 10,
        carbs: Math.round(calculatedValues.carbs * 10) / 10,
        fat: Math.round(calculatedValues.fat * 10) / 10,
        food_description: selectedFood.food_description,
        food_id: selectedFood.food_id,
        food_type: selectedFood.food_type,
        food_url: selectedFood.food_url,
      };

      console.log('Saving meal data:', mealData); // Debug log
      await addMeal(userId, mealType, mealData, date);

      if (await getTodayTotal(userId, user?.goals.dailyCalories || 0)) {
        await addPoints(userId, 10);
      }
      const tt = await getWeeklyMealStats(userId, user?.goals.dailyCalories || 0);
      if (tt === 7) {
        await addPoints(userId, 100);
      }

      onAdd();
      onClose();
    } catch (error) {
      console.error('Error saving meal:', error);
      // You might want to show an error message to the user here
    } finally {
      setIsSaving(false);
    }
  };

  const getUnitLabel = () => {
    if (!unitInfo) return '';
    return unitInfo.baseUnit;
  };

  return (
    // <Pressable
    //   className="absolute left-0 right-0 h-full  w-full flex items-center justify-center bg-black px-4"
    <Modal visible={visible} transparent animationType='fade' >
      <View className='flex-1 items-center justify-center bg-black/60 px-4'>
      <View className="absolute  w-full rounded-3xl bg-[#393C43] p-5">
        <View className='flex-1 flex-row justify-between'>
        <Text className="text-lg font-semibold text-white">Add Meal</Text>
        <TouchableOpacity
                  className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
                  onPress={onClose}>
                <Text className='text-white text-lg'>X</Text>
        </TouchableOpacity>
        </View>
        <Text className="mt-1 text-lg text-gray-300">{selectedFood?.food_name}</Text>

        <View className="h-px my-5 bg-gray-600" />

        <Text className="mb-2 text-lg font-semibold text-white">
          Enter the Quantity{getUnitLabel() ? ` (${getUnitLabel()})` : ''}
        </Text>
        <TextInput
          className="rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-lg placeholder:font-semibold "
          placeholder={getUnitLabel() ? `Enter amount in ${getUnitLabel()}` : 'Enter amount'}
          placeholderTextColor="#9CA3AF"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
        />
        <View className="my-4 flex-row justify-between flex-wrap ">
          <View className="h-20 w-20 items-center overflow-hidden justify-center rounded-2xl bg-gray-600">
            <Text className="text-base font-bold text-white text-clip">{calculatedValues.calories}</Text>
            <Text className="text- text-white text-clip">Cal</Text>
          </View>

          <View className="h-20 w-20 items-center justify-center rounded-2xl bg-gray-600">
            <Text className="text-base font-bold text-white text-clip">{calculatedValues.carbs}g</Text>
            <Text className="text-xs text-white text-clip">Carbs</Text>
          </View>

          <View className="h-20 w-20 items-center justify-center rounded-2xl bg-gray-600">
            <Text className="text-base font-bold text-white text-clip">{calculatedValues.fat}g</Text>
            <Text className="text-xs text-white text-clip">Fat</Text>
          </View>

          <View className="h-20 w-20 items-center justify-center rounded-2xl bg-gray-600">
            <Text className="text-base font-bold text-white text-clip">{calculatedValues.protein}g</Text>
            <Text className="text-xs text-white text-clip">Protein</Text>
          </View>
        </View>

        <TouchableOpacity
          className="mt-5 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}
          disabled={isSaving}>
          <Text className=" text-xl font-semibold text-white">
            {isSaving ? 'Saving...' : 'Save Meal'}
          </Text>
        </TouchableOpacity>
      </View>
      </View>
    </Modal>
  );
};

export default AddMealPopup;
