import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import AddScreen from '~/components/admin/AddScreen';
import Manage from '~/components/admin/ManageScreen';
import CustomTabBar from '../components/CustomTabBar';
import { useState } from 'react';
import BottomSheet from '../components/BottomSheet';
import ManageTrainer from './ManageTrainer';

const TrainerScreen = ({ navigation }: { navigation: any }) => {

const Tab = createMaterialTopTabNavigator();

  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainer" />}>
      <Tab.Screen name="Manage" component={ManageTrainer} />
      <Tab.Screen name="Add" component={AddScreen} />
    </Tab.Navigator>
  );
};

export default TrainerScreen;
