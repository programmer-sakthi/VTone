import { addDoc, collection } from 'firebase/firestore';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import InputField from '~/components/InputField';
import { db } from '~/firebase/firebaseConfig';

const AddScreen = () => {
  const [trainerName, setTrainerName] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    if (!trainerName || !trainerId || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await addDoc(collection(db, 'Trainers'), {
        trainerName,
        trainerId,
        password,
      });
    } catch (error) {
      console.error('Error adding document: ', error);
      Alert.alert('Error', 'Failed to add trainer');
    }

    console.log('Trainer Added:', { trainerName, trainerId, password });

    setTrainerName('');
    setTrainerId('');
    setPassword('');
  };

  return (
    <View className="flex-1 items-center bg-[#111214] p-5">
      <InputField
        label="Enter Trainer Name"
        placeholder="e.g., Lucy"
        value={trainerName}
        onChangeText={(text) => {
          setTrainerName(text);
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
