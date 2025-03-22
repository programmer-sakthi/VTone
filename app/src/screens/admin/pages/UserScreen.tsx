import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Button, Text, View } from "react-native";
import { useAppContext } from "~/context/AppContex";
import CustomTabBar from "../components/CustomTabBar";

const Tab = createMaterialTopTabNavigator();
const ManageScreen = () => <Text>Manage Trainer</Text>;
const AddScreen = () => <Text>Add Trainer</Text>;


const UserScreen = ({ navigation }: { navigation: any }) => {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} type="user" />}
    >
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
    </Tab.Navigator>
  );
};
export default UserScreen;
