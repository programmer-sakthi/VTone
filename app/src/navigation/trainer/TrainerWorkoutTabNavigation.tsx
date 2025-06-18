import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import AddWorkoutPlan from '~/screens/trainer/pages/AddWorkoutPlan';
import TrainerWorkoutPlan from '~/screens/trainer/pages/TrainerWorkoutPlan';

const TrainerWorkoutTabNavigation = () => {
  const Tab = createMaterialTopTabNavigator();
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainerdiet" />}>
      <Tab.Screen name="All Plan" component={TrainerWorkoutPlan} />
      <Tab.Screen name="Create Plan" component={AddWorkoutPlan} initialParams={{ plan: null }} />
    </Tab.Navigator>
  );
};

export default TrainerWorkoutTabNavigation;
