import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { handleAddTrainer } from '~/api/admin/addTrainer';
import InputField from '~/components/InputField';

const AddScreen = () => {
  const [trainerId, setTrainerId] = useState('');
  const [email, setEmail] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    if (!trainerName || !trainerId || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      handleAddTrainer({
        trainerName,
        trainerId,
        password,
        email,
      });
      Alert.alert('Success', 'Trainer added successfully');
    } catch (error) {
      console.error('Error adding document: ', error);
      Alert.alert('Error', 'Failed to add trainer');
    }
  };

  return (
    <View className="flex-1 items-center bg-[#111214] p-5">
      <InputField
        label="Enter Email"
        placeholder="Enter the trainer's email"
        value={email}
        secureTextEntry
        onChangeText={(text) => {
          setEmail(text);
        }}
      />
      <InputField
        label="Enter Trainer ID"
        placeholder="e.g., T001"
        value={trainerId}
        onChangeText={(text) => {
          setTrainerId(text);
        }}
      />
      <InputField
        label="Enter Trainer Name"
        placeholder="e.g., Lucy"
        value={trainerName}
        onChangeText={(text) => {
          setTrainerName(text);
        }}
      />
      <InputField
        label="Enter Password"
        placeholder="Can be same as Trainer ID"
        value={password}
        secureTextEntry
        onChangeText={(text) => {
          setPassword(text);
        }}
      />

      <View className="mt-10 w-[90%]">
        <Pressable
          className="w-full items-center rounded-xl bg-[#FD5555] p-5"
          onPress={handleSubmit}>
          <Text className="font-bold text-white">Add Trainer</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default AddScreen;
