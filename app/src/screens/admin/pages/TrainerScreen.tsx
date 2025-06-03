import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddScreen from '~/components/admin/AddScreen';
import ManageTrainer from './ManageTrainer';
import CustomTabBar from '../components/CustomTabBar';
import { handleAddTrainer } from '~/api/admin/addTrainer';

const TrainerScreen = ({ navigation }: { navigation: any }) => {
  const Tab = createMaterialTopTabNavigator();

  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainer" />}>
      <Tab.Screen name="Manage" component={ManageTrainer} />
      <Tab.Screen
        name="Add"
      >
        {(props) => (
          <AddScreen
            type="trainer"
            onSubmit={(data) =>
              handleAddTrainer({
                trainerName: data.name,
                trainerId: data.id,
                password: data.password,
                email: data.email,
                phone: data.phone,
              })
            }
            navigation={props.navigation}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default TrainerScreen;
