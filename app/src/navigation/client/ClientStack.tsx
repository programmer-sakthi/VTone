<<<<<<< HEAD

import { createStackNavigator } from '@react-navigation/stack';
import AddMealScreen from '~/screens/client/pages/AddMeal';
import ClientHome from '~/screens/client/pages/ClientHome';
import DietPlan from '~/screens/client/pages/DietPlan';
import WorkoutPlan from '~/screens/client/pages/WorkoutPlan';

const Stack = createStackNavigator();

const ClientStack = () => {
  return (
      <Stack.Navigator 
      initialRouteName="ClientHome"
      screenOptions={{
        headerShown: false,
      }}
      >
      <Stack.Screen name="ClientHome" component={ClientHome} />
      <Stack.Screen name="WorkoutPlan" component={WorkoutPlan} />
      <Stack.Screen name="DietPlan" component={DietPlan} />
      <Stack.Screen name="AddMeal" component={AddMealScreen}  initialParams={{name:null}}/>
      </Stack.Navigator>
  );
};

export default ClientStack;
=======
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useContext, useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { AuthContext } from '../../context/AuthContext'; // Import AuthContext

const TrainerStack = () => {
  const { logout } = useContext(AuthContext); // Use logout function from AuthContext
  const [storedValues, setStoredValues] = useState({
    userRole: '',
    userEmail: '',
    userId: '',
  });

  // Function to fetch all AsyncStorage values
  const fetchStoredValues = async () => {
    try {
      const userRole = await AsyncStorage.getItem('userRole');
      const userEmail = await AsyncStorage.getItem('userEmail');
      const userId = await AsyncStorage.getItem('userId');

      setStoredValues({
        userRole: userRole || 'N/A',
        userEmail: userEmail || 'N/A',
        userId: userId || 'N/A',
      });
    } catch (error) {
      console.error('Error fetching stored values:', error);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await logout(); // Call logout function from AuthContext
      Alert.alert('Success', 'You have been logged out');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to log out');
    }
  };

  useEffect(() => {
    fetchStoredValues(); // Fetch stored values on component mount
  }, []);

  return (
    <View className="flex-1 bg-body_bg p-5">
      <Text className="mb-4 text-lg font-bold text-white">Trainer Dashboard</Text>

      {/* Display stored values */}
      <View className="mb-4">
        <Text className="mb-2 text-white">Role: {storedValues.userRole}</Text>
        <Text className="mb-2 text-white">Email: {storedValues.userEmail}</Text>
        <Text className="mb-2 text-white">User ID: {storedValues.userId}</Text>
      </View>

      {/* Logout Button */}
      <Pressable className="w-full items-center rounded-lg bg-btn_red p-4" onPress={handleLogout}>
        <Text className="font-bold text-white">Logout</Text>
      </Pressable>
    </View>
  );
};

export default TrainerStack;
>>>>>>> 6c30b2dd444e7552780d7a1a9508d93b1b726e40
