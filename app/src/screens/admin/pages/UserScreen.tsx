import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Text } from 'react-native';
import { handleAddClient } from '~/api/admin/addClient';
import CustomTabBar from '../components/CustomTabBar';
import AddScreen from '~/components/admin/AddScreen';
import ManageClient from '~/components/admin/ManageClient';

const Tab = createMaterialTopTabNavigator();
const ManageScreen = () => <Text>Manage Trainer</Text>;
const AddUserScreen = () => <AddScreen type='client' onSubmit={handleAddClient} />;

const UserScreen = ({ navigation }: { navigation: any }) => {
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="Client" />}>
      <Tab.Screen name="Manage" component={() => <ManageClient navigation={navigation} />} />
      <Tab.Screen name="Add" component={AddUserScreen} />
    </Tab.Navigator>
  );
};
export default UserScreen;
