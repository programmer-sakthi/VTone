import { View, Text, Image, ScrollView, Dimensions, Pressable, Button } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { FontAwesome } from '@expo/vector-icons';

import { NavigationProp } from '@react-navigation/native';

type HomeScreenProps = {
  navigation: NavigationProp<any>;
};

const HomeScreen = ({ navigation }: HomeScreenProps) => {
  return (
    <ScrollView className="h-full bg-black px-4 pt-6 p-4">
      <Button
        title="Admin"
        onPress={() => navigation.navigate("Admin")}
        color="#2563eb"
      />
      <Button title="Trainer" onPress={() => navigation.navigate("Trainer")} color="#059669" />
      <Button title="User" onPress={() => navigation.navigate("User")} color="#2563eb" />
      <Button title="Fees Management" onPress={() => navigation.navigate("Fees Management")} />
    </ScrollView>
  )
}

export default HomeScreen