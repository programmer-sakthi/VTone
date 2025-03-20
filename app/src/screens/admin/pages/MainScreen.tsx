
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from "@react-navigation/native";

import CustomHeader from '../components/CustomStackHeader';
import HomeScreen from './HomeScreen';
import AdminScreen from './AdminScreen';
import TrainerScreen from './TrainerScreen';
import UserScreen from './UserScreen';
import FeesManagement from './FeesManagement';


const Stack = createStackNavigator();

const MainScreen = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home"
        screenOptions={({route})=>({
          header : () => CustomHeader({title: route.name})
        })}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="Trainer" component={TrainerScreen} />
        <Stack.Screen name="User" component={UserScreen} />
        <Stack.Screen name="Fees Management" component={FeesManagement} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MainScreen;
