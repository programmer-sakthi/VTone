import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import CreateWorkout from '~/screens/trainer/pages/CreateWorkout';
import ExerciseList from '~/screens/trainer/pages/ExerciseList';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

const ExercisesTabNavigation = () => {
  const Tab = createMaterialTopTabNavigator();
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainerdiet" />}>
      <Tab.Screen name="All Exercises" component={ExerciseList} />
      <Tab.Screen name="Create Exercise" component={CreateWorkout} initialParams={{ plan: null }} />
    </Tab.Navigator>
  );
};

export default ExercisesTabNavigation;
