import { View, Text } from 'react-native';
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import CustomTabBar from '~/screens/admin/components/CustomTabBar';
import TrainerDietPlan from '~/screens/trainer/pages/TrainerDietPlan';
import AddDietPlan from '~/screens/trainer/pages/AddDietPlan';

const TrainerDietTabNavigation = () => {
  const Tab = createMaterialTopTabNavigator();
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainerdiet" />}>
      <Tab.Screen name="All Plan" component={TrainerDietPlan} />
      <Tab.Screen name="Create Plan" component={AddDietPlan} initialParams={{ plan: null }} />
    </Tab.Navigator>
  );
};

export default TrainerDietTabNavigation;
