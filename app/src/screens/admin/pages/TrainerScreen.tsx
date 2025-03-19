import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Text, View, Pressable } from "react-native";
import CustomTabBar from "../components/CustomTabBar";


const Tab = createMaterialTopTabNavigator();
const ManageScreen = () => <Text>Manage Trainer</Text>;
const AddScreen = () => <Text>Add Trainer</Text>;

const TrainerScreen = ({ navigation }: { navigation: any }) => {
  return (
    <Tab.Navigator
     tabBar={(props) => <CustomTabBar {...props} type="trainer" />}
    >
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
    </Tab.Navigator>
  );
};

export default TrainerScreen;
