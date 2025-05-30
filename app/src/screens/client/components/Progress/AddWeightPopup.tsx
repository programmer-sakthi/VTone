import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { addWeightProgress } from '~/api/client/addWeightProgress';

const AddWeightPopup = ({
  onClose,
  onAdd,
  clientId,
}: {
  onClose: () => void;
  onAdd: (weight: number, date: Date) => void;
  clientId: string;
}) => {
  const [weight, setWeight] = useState<string>('');
  const [date, setDate] = useState<Date>(new Date()); // Default to current date
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  const handleSave = async () => {
    if (weight) {
      const weightNumber = parseFloat(weight);
      if (!isNaN(weightNumber)) {
        onAdd(weightNumber, date);

        try {
          await addWeightProgress(clientId, date.toISOString().split('T')[0], weightNumber);
          alert('Weight added successfully');
        } catch (error) {
          console.error('Error adding weight progress:', error);
        }
      }
    }

    onClose();
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Pressable
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      onPress={onClose}>
      <View
        className="w-full max-w-md rounded-3xl bg-[#393C43] p-6 pb-8"
        style={{ elevation: 5 }}
        onStartShouldSetResponder={() => true}>
        <Text className="text-2xl font-semibold text-white">What's your weight today?</Text>
        <Text className="mt-1 text-lg text-gray-300">
          Keep track of your weight to see results fast.
        </Text>

        <View className="my-5 h-px bg-gray-600" />

        <Text className="mb-2 text-lg font-semibold text-white">Enter your weight</Text>
        <TextInput
          className="h-14 rounded-xl bg-gray-700 px-4 text-lg text-white"
          placeholder="eg: 75 or 75.6"
          placeholderTextColor="#9CA3AF"
          value={weight}
          onChangeText={setWeight}
          keyboardType="numeric"
        />

        <Text className="mb-2 mt-4 text-lg font-semibold text-white">Date</Text>
        <TouchableOpacity
          onPress={showDatepicker}
          className="flex h-14 flex-row items-center rounded-xl bg-gray-700 px-4">
          <Text className="text-lg text-white">{formatDate(date)}</Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={date}
            mode="date"
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}

        <TouchableOpacity
          className="mt-6 h-14 items-center justify-center rounded-xl bg-[#FF5A5F]"
          onPress={handleSave}>
          <Text className="text-xl font-semibold text-white">Save</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

export default AddWeightPopup;
