import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import React, { createContext, useContext } from 'react';
import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import AddWorkoutPlan from '~/screens/trainer/pages/AddWorkoutPlan';
import CreatePlan from '~/screens/trainer/pages/assignplan/CreatePlan';
import PlanList from '~/screens/trainer/pages/assignplan/PlanList';
import { useRoute, RouteProp } from '@react-navigation/native';

interface WorkoutPlanContextType {
  clientId: string | undefined;
  selectedDate: string | undefined;
}

type RootStackParamList = {
  'Client Workout Plan': {
    clientId: string;
    selectedDate: string;
  };
};

export const WorkoutPlanContext = createContext<WorkoutPlanContextType>({
  clientId: undefined,
  selectedDate: undefined,
});

const ClientWorkoutTabNavigation = () => {
  const Tab = createMaterialTopTabNavigator();
  const route = useRoute<RouteProp<RootStackParamList, 'Client Workout Plan'>>();
  const { clientId, selectedDate } = route.params;

  return (
    <WorkoutPlanContext.Provider value={{ clientId, selectedDate }}>
      <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainerdiet" />}>
        <Tab.Screen name="All Plan" component={PlanList} />
        <Tab.Screen name="Create Plan" component={CreatePlan} initialParams={{ plan: null }} />
      </Tab.Navigator>
    </WorkoutPlanContext.Provider>
  );
};

export default ClientWorkoutTabNavigation;
