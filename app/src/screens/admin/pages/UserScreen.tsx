import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Text } from 'react-native';
import { handleAddClient } from '~/api/admin/addClient';
import CustomTabBar from '../components/CustomTabBar';
import AddScreen from '~/components/admin/AddScreen';
import ManageClient from '~/components/admin/ManageClient';

const Tab = createMaterialTopTabNavigator();
const ManageScreen = () => <Text>Manage Trainer</Text>;

// Wrapper function to ensure data matches UserData interface
const handleAddClientWrapper = async (data: {
  name: string;
  id: string;
  password: string;
  email: string;
  phone: string;
  joiningDate?: string;
  feeDetails?: {
    plan: "monthly" | "quarterly" | "half-yearly" | "yearly";
    lastFeeDate: string;
  };
}) => {
  // Ensure feeDetails is present with default values if not provided
  const clientData = {
    ...data,
    feeDetails: data.feeDetails || {
      plan: "monthly",
      lastFeeDate: new Date().toISOString()
    }
  };
  
  await handleAddClient(clientData);
};

const AddUserScreen = ({ navigation }: { navigation: any }) => (
  <AddScreen type='client' onSubmit={handleAddClientWrapper} navigation={navigation} />
);

const UserScreen = ({ navigation }: { navigation: any }) => {
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="Client" />}>
      <Tab.Screen name="Manage" component={() => <ManageClient navigation={navigation} />} />
      <Tab.Screen name="Add" component={AddUserScreen} />
    </Tab.Navigator>
  );
};

export default UserScreen;
