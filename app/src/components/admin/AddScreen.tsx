import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { ScrollView } from 'react-native'; // Import ScrollView
import InputField from '~/components/InputField';
import { addUser } from '~/api/admin/addTrainer'; // Import the addUser function

const AddScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [role, setRole] = useState<'admin' | 'client' | 'trainer'>('trainer'); // Default role is 'trainer'

  const handleSubmit = async () => {
    if (!name || !email || !password || !phone) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await addUser({
        email,
        password,
        role,
        name,
        phone,
        profilePicture, // Optional field
      });

      Alert.alert('Success', 'Trainer added successfully');
      console.log('Trainer Added:', { name, email, phone, role });

      // Clear input fields
      setName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setProfilePicture('');
    } catch (error: any) {
      console.error('Error adding trainer:', error.message);
      Alert.alert('Error', 'Failed to add trainer');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="bg-[#111214] p-5">
      <View className="flex-1 items-center">
        <InputField
          label="Enter Trainer Name"
          placeholder="e.g., John Doe"
          value={name}
          onChangeText={(text) => {
            setName(text);
          }}
        />
        <InputField
          label="Enter Trainer Email"
          placeholder="e.g., trainer@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
          }}
        />
        <InputField
          label="Enter Password"
          placeholder="e.g., securepassword"
          value={password}
          secureTextEntry
          onChangeText={(text) => {
            setPassword(text);
          }}
        />
        <InputField
          label="Enter Phone Number"
          placeholder="e.g., +1234567890"
          value={phone}
          onChangeText={(text) => {
            setPhone(text);
          }}
        />
        <InputField
          label="Enter Profile Picture URL (Optional)"
          placeholder="e.g., https://example.com/profile.jpg"
          value={profilePicture}
          onChangeText={(text) => {
            setProfilePicture(text);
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
    </ScrollView>
  );
};

export default AddScreen;
