import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { updateTrainer } from '~/api/admin/updateTrainer';
import InputField from '~/components/InputField';
import { db } from '~/firebase/firebaseConfig';

interface EditTrainerModalProps {
  isVisible: boolean;
  onClose: () => void;
  trainerId: string | null;
}

const EditTrainerModal: React.FC<EditTrainerModalProps> = ({ isVisible, onClose, trainerId }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [oldEmail, setOldEmail] = useState('');

  useEffect(() => {
    if (isVisible && trainerId) {
      fetchTrainerData();
    }
  }, [isVisible, trainerId]);

  const fetchTrainerData = async () => {
    try {
      const trainerRef = doc(db, 'Trainers', trainerId!);
      const trainerDoc = await getDoc(trainerRef);

      if (trainerDoc.exists()) {
        const data = trainerDoc.data();
        setName(data.trainerName || '');
        setEmail(data.email || '');
        setOldEmail(data.email || '');
        setPhone(data.phone || '');
      }
    } catch (error) {
      console.error('Error fetching trainer data:', error);
      Alert.alert('Error', 'Failed to fetch trainer data');
    }
  };

  const handleSubmit = async () => {
    if (!name || !email || !phone) {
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

    try {
      await updateTrainer(trainerId!, {
        trainerName: name,
        email: email,
        phone: phone,
        oldEmail: oldEmail,
      });
      Alert.alert('Success', 'Trainer updated successfully');
      onClose();
    } catch (error) {
      console.error('Error updating trainer:', error);
      Alert.alert('Error', 'Failed to update trainer');
    }
  };

  if (!isVisible) return null;

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
      <View className="flex-1 items-center bg-[#111214] p-5">
        <InputField
          label="Trainer Email"
          placeholder="abc@gmail.com"
          value={email}
          onChangeText={setEmail}
        />
        <InputField
          label="Trainer Name"
          placeholder="e.g., Lucy"
          value={name}
          onChangeText={setName}
        />
        <InputField
          label="Trainer Phone Number"
          placeholder="e.g., 1234567890"
          value={phone}
          onChangeText={setPhone}
        />

        <View className="mt-10 w-[90%]">
          <Pressable
            className="w-full items-center rounded-xl bg-[#FD5555] p-5"
            onPress={handleSubmit}>
            <Text className="font-bold text-white">Update Trainer</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

export default EditTrainerModal;
