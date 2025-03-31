import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddScreen from '~/components/admin/AddScreen';
import ManageScreen from '~/components/admin/ManageScreen';
import CustomTabBar from '../components/CustomTabBar';

const Tab = createMaterialTopTabNavigator();

const TrainerScreen = () => {
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainer" />}>
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
    </Tab.Navigator>
  );
};

export default TrainerScreen;
