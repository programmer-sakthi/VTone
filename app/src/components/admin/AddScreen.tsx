import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import InputField from '~/components/InputField';

interface AddScreenProps {
  type: 'trainer' | 'client';
  onSubmit: (data: {
    name: string;
    id: string;
    password: string;
    email: string;
    phone: string;
    joiningDate?: string;
  }) => Promise<void>;
}

const AddScreen: React.FC<AddScreenProps> = ({ type, onSubmit }) => {
  const [id, setId] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [joiningDate, setJoiningDate] = useState<Date>(new Date());


  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);

  const handleConfirm = (date: Date) => {
    setJoiningDate(date);
    hideDatePicker();
  };

  const handleSubmit = async () => {
    if (!name || !id || !password || !phone) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      Alert.alert('Error', 'Invalid email format');
      return;
    }

    if (phone.length !== 10 || isNaN(Number(phone))) {
      Alert.alert('Error', 'Phone number must be 10 digits long');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    try {
      const data = {
        name,
        id,
        password,
        email,
        phone,
        ...(type === 'client' && { joiningDate: joiningDate.toISOString().split('T')[0] }),
      };

      await onSubmit(data);
      Alert.alert('Success', `${type === 'trainer' ? 'Trainer' : 'Client'} added successfully`);
    } catch (error) {
      console.error('Error adding document: ', error);
      Alert.alert('Error', `Failed to add ${type}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      <View className="flex-1 items-center bg-[#111214] p-5">
        <InputField
          label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Email`}
          placeholder="abc@gmail.com"
          value={email}
          onChangeText={setEmail}
        />
        <InputField
          label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} ID`}
          placeholder={`e.g., ${type === 'trainer' ? 'T001' : 'C001'}`}
          value={id}
          onChangeText={setId}
        />
        <InputField
          label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Name`}
          placeholder={`e.g., ${type === 'trainer' ? 'Lucy' : 'John'}`}
          value={name}
          onChangeText={setName}
        />
        <InputField
          label={`Enter ${type === 'trainer' ? 'Trainer' : 'Client'} Phone Number`}
          placeholder="e.g., 1234567890"
          value={phone}
          onChangeText={setPhone}
        />
        <InputField
          label="Enter Password"
          placeholder="Can be same as ID"
          value={password}
          secureTextEntry
          onChangeText={setPassword}
        />

        {/* Client Only: Joining Date Picker */}
        {type === 'client' && (
          <View className="my-4 w-[90%]">
            <Text className="mb-2 text-white">Select Joining Date</Text>
            <Pressable
              onPress={showDatePicker}
              className="w-full rounded-lg border border-white p-3">
              <Text className="text-white">{joiningDate.toDateString()}</Text>
            </Pressable>

            <DateTimePickerModal
              isVisible={isDatePickerVisible}
              mode="date"
              date={joiningDate}
              onConfirm={handleConfirm}
              onCancel={hideDatePicker}
            />
          </View>
        )}

        <View className="mt-10 w-[90%]">
          <Pressable
            className="w-full items-center rounded-xl bg-[#FD5555] p-5"
            onPress={handleSubmit}>
            <Text className="font-bold text-white">
              Add {type === 'trainer' ? 'Trainer' : 'Client'}
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

export default AddScreen;
