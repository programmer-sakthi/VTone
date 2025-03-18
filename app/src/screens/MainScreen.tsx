import React from "react";
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from "@react-navigation/native";
import AdminScreen from "./AdminScreen";
import TrainerScreen from "./TrainerScreen";
import UserScreen from "./UserScreen";

// Create a HomeScreen to navigate

const Stack = createStackNavigator();

const MainScreen = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Admin">
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="Trainer" component={TrainerScreen} />
        <Stack.Screen name="User" component={UserScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MainScreen;
