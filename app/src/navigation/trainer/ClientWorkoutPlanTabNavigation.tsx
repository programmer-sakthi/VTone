
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import AddWorkoutPlan from '~/screens/trainer/pages/AddWorkoutPlan';
import CreatePlan from '~/screens/trainer/pages/assignplan/CreatePlan';
import PlanList from '~/screens/trainer/pages/assignplan/PlanList';

const ClientWorkoutTabNavigation = () => {
  const Tab = createMaterialTopTabNavigator();
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainerdiet" />}>
      <Tab.Screen name="All Plan" component={PlanList} />
      <Tab.Screen name="Create Plan" component={CreatePlan} initialParams={{plan : null}}/>
    </Tab.Navigator>
  );
}

export default ClientWorkoutTabNavigation