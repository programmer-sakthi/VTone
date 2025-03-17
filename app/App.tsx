import { StatusBar } from "expo-status-bar";
import { View, Text, Button } from "react-native";
import { AppProvider, useAppContext } from "./context/AppContext"; // Import Context Provider

export default function App() {
  return (
    <AppProvider> 
      <MainScreen />
    </AppProvider>
  );
}

// Child Component Example
const MainScreen = () => {
  const { user, setUser } = useAppContext(); // Use context data

  return (
    <View className="flex-1 items-center justify-center bg-gray-200">
      <Text className="text-xl font-bold text-blue-800">Hello, {user}!</Text>
      <Button title="Change User" onPress={() => setUser("Nithish")} />
      <StatusBar style="auto" />
    </View>
  );
};
