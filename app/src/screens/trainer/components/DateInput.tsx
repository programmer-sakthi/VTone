import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';
import { CalendarDays } from 'lucide-react-native';

type DateInputProps = {
  value: string;
  onChange: (date: string) => void; // Accept an onChange prop
};

export default function DateInput({ value, onChange }: DateInputProps) {
  const [date, setDate] = useState('');
  const [isPickerVisible, setPickerVisible] = useState(false);
  useEffect(() => {
    setDate(value);
  }, [value]);
  const showPicker = () => setPickerVisible(true);
  const hidePicker = () => setPickerVisible(false);

  const handleConfirm = (selectedDate: Date) => {
    const formatted = format(selectedDate, 'dd-MM-yyyy');
    setDate(formatted);
    onChange(formatted); // Call the onChange prop with the selected date
    hidePicker();
  };

  return (
    <View>
      <View className="mb-6 flex-row items-center rounded-2xl bg-gray-90 px-4 py-1">
        <TextInput
          placeholder="eg: 12-02-2025"
          placeholderTextColor="#A1A1AA"
          
          value={date}
          editable={false}
          className="flex-1 text-xl font-semibold text-white"
        />
        <TouchableOpacity onPress={showPicker}>
          <CalendarDays color="white" size={24} />
        </TouchableOpacity>
      </View>

      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hidePicker}
      />
    </View>
  );
}
