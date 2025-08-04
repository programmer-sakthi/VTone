import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';

const UNITS = ['g', 'kg', 'ml', 'l', 'piece', 'cup', 'tbsp', 'oz', 'serving'];

interface CustomFoodModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (food: any) => void;
  initialData?: any;
}

const CustomFoodModal = ({ visible, onClose, onSave, initialData }: CustomFoodModalProps) => {
  const [foodName, setFoodName] = useState('');
  const [unit, setUnit] = useState(UNITS[0]);
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  useEffect(() => {
    if (initialData) {
      setFoodName(initialData.food_name || '');
      setUnit(initialData.unit || UNITS[0]);
      setCalories(initialData.calories?.toString() || '');
      setProtein(initialData.protein?.toString() || '');
      setCarbs(initialData.carbs?.toString() || '');
      setFat(initialData.fat?.toString() || '');
    } else {
      setFoodName('');
      setUnit(UNITS[0]);
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
    }
  }, [initialData, visible]);

  const handleSave = () => {
    if (!foodName.trim() || !calories || !protein || !carbs || !fat) return;
    onSave({
      food_name: foodName,
      unit,
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
      food_type: 'custom',
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 items-center justify-center bg-black/60 px-4">
        <View className="w-full rounded-3xl bg-[#393C43] p-8">
          <Text className="mb-4 text-2xl font-semibold text-white">
            {initialData ? 'Edit' : 'Add'} Custom Food
          </Text>
          <TextInput
            className="mb-3 rounded-xl bg-gray-90 px-4 py-3 text-white"
            placeholder="Food Name"
            placeholderTextColor="#aaa"
            value={foodName}
            onChangeText={setFoodName}
          />
          <View className="mb-3">
            <Text className="mb-1 text-white">Unit</Text>
            <View className="rounded-xl bg-gray-90">
             {/* {UNITS.map((u) => (
                <TouchableOpacity
                  key={u}
                  className={`px-4 py-2 ${unit === u ? 'bg-red-500' : ''}`}
                  onPress={() => setUnit(u)}>
                  <Text className={`text-lg ${unit === u ? 'text-white' : 'text-gray-300'}`}>
                    {u}
                  </Text>
                </TouchableOpacity>
              ))}*/}
               <View>
                <Picker
                selectedValue={unit}
                onValueChange={(value) => setUnit(value)}
                 style={{  color: 'white' }}>
                <Picker.Item label="Select a unit"  value="" />
                {UNITS.map((u) => (
                  <Picker.Item key={u} label={u} value={u} />
                ))}
              </Picker>
              </View> 
            </View>
          </View>
          <TextInput
            className="mb-3 rounded-xl bg-gray-90 px-4 py-3 text-white"
            placeholder="Calories per unit"
            placeholderTextColor="#aaa"
            value={calories}
            onChangeText={setCalories}
            keyboardType="numeric"
          />
          <TextInput
            className="mb-3 rounded-xl bg-gray-90 px-4 py-3 text-white"
            placeholder="Protein (g)"
            placeholderTextColor="#aaa"
            value={protein}
            onChangeText={setProtein}
            keyboardType="numeric"
          />
          <TextInput
            className="mb-3 rounded-xl bg-gray-90 px-4 py-3 text-white"
            placeholder="Carbs (g)"
            placeholderTextColor="#aaa"
            value={carbs}
            onChangeText={setCarbs}
            keyboardType="numeric"
          />
          <TextInput
            className="mb-6 rounded-xl bg-gray-90 px-4 py-3 text-white"
            placeholder="Fat (g)"
            placeholderTextColor="#aaa"
            value={fat}
            onChangeText={setFat}
            keyboardType="numeric"
          />
          <View className="flex-row justify-between">
            <TouchableOpacity className="rounded-xl bg-gray-80 px-6 py-3" onPress={onClose}>
              <Text className="text-lg font-bold text-white">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity className="rounded-xl bg-red-500 px-6 py-3" onPress={handleSave}>
              <Text className="text-lg font-bold text-white">{initialData ? 'Update' : 'Add'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CustomFoodModal;
