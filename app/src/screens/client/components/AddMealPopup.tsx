import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface FoodItem {
  food_description: string;
  food_id: string;
  food_name: string;
  food_type: string;
  food_url: string;
}

interface AddMealPopupProps {
  onClose: () => void;
  onAdd: (quantity: string) => void;
  selectedFood: FoodItem | null;
}

interface NutritionInfo {
  baseUnit: string;
  baseAmount: number;
  calories: number;
  carbs: number;
  fat: number;
  protein: number;
}

const AddMealPopup = ({ onClose, onAdd, selectedFood }: AddMealPopupProps) => {
  const [quantity, setQuantity] = useState('');
  const [calculatedValues, setCalculatedValues] = useState({
    calories: 0,
    carbs: 0,
    fat: 0,
    protein: 0,
  });
  const [unitInfo, setUnitInfo] = useState<NutritionInfo | null>(null);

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
      const nutritionInfo = extractNutritionValues(selectedFood.food_description);
      setUnitInfo(nutritionInfo);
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

  const handleSave = () => {
    if (quantity.trim() !== '') {
      onAdd(quantity);
    }
    onClose();
  };

  const getUnitLabel = () => {
    if (!unitInfo) return '';
    return unitInfo.baseUnit;
  };

  return (
    <Pressable
      className="absolute bottom-0 left-0 right-0 top-0 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View className="w-full rounded-3xl bg-[#393C43] p-8">
        <Text className="text-2xl font-semibold text-white">Add Meal</Text>
        <Text className="mt-1 text-lg text-gray-300">{selectedFood?.food_name}</Text>

        <View className="my-6 h-px bg-gray-600" />

        <Text className="mb-2 text-lg font-semibold text-white">
          Enter the Quantity{getUnitLabel() ? ` (${getUnitLabel()})` : ''}
        </Text>
        <TextInput
          className="h-16 rounded-xl bg-gray-90 px-4 py-3 text-white placeholder:text-xl placeholder:font-semibold placeholder:text-gray-400"
          placeholder={getUnitLabel() ? `Enter amount in ${getUnitLabel()}` : 'Enter amount'}
          placeholderTextColor="#9CA3AF"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
        />
        <View className="mt-4 flex-row justify-between">
          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-red-500">
            <Text className="text-2xl font-bold text-white">{calculatedValues.calories}</Text>
            <Text className="text-sm text-white">Cal</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-yellow-400">
            <Text className="text-2xl font-bold text-white">{calculatedValues.carbs}g</Text>
            <Text className="text-sm text-white">Carbs</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-blue-500">
            <Text className="text-2xl font-bold text-white">{calculatedValues.fat}g</Text>
            <Text className="text-sm text-white">Fat</Text>
          </View>

          <View className="m-2 h-20 w-20 items-center justify-center rounded-full bg-green-500">
            <Text className="text-2xl font-bold text-white">{calculatedValues.protein}g</Text>
            <Text className="text-sm text-white">Protein</Text>
          </View>
        </View>

        <TouchableOpacity
          className="mt-5 h-16 items-center justify-center rounded-xl bg-[#FF5A5F] py-3"
          onPress={handleSave}>
          <Text className="text-base text-xl font-semibold text-white">Save Meal</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AddMealPopup;
