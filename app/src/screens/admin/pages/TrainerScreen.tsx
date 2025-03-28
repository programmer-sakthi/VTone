import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Pressable, Text, View } from 'react-native';

import InputField from '~/components/InputField';

import CustomTabBar from '../components/CustomTabBar';
import { useState } from 'react';
import BottomSheet from '../components/BottomSheet';
const Tab = createMaterialTopTabNavigator();

const ManageScreen = ({ navigation }: any) => {
  const [isSheetVisible, setSheetVisible] = useState<boolean>(false);
  const [trainerId, setTrainerId] = useState<number | null>(null);
  return (
    <View className="flex-1 items-center justify-center bg-[#111214]">
      <Text className="text-white">Manage Trainer</Text>
      {[1, 2, 3, 4].map((id) => (
        <Pressable key={id} className="rounded-md bg-blue-500 p-4" onPress={() => {setSheetVisible(true); setTrainerId(id)}}>
          <Text className="text-white">Add Trainer {id}</Text>
        </Pressable>
      ))}
      {isSheetVisible && (
        <BottomSheet
          navigation={navigation}
          isVisible={isSheetVisible}
          onClose={() => setSheetVisible(false)}
          trainerId={trainerId}
        />
      )}
    </View>
  );
};

const AddScreen = () => {
  return (
    <View className="flex-1 items-center border-2 bg-[#111214]">
      <InputField label="Enter Trainer Name" placeholder="eg : Lucy" />
      <InputField label="Enter Trainer ID" placeholder="eg : T001" />
      <InputField label="Enter Password" placeholder="can be same as trainer ID" />
      <View className="mt-10 w-[90%]">
        <Pressable className="mt-[30%] flex w-[100%] items-center rounded-xl bg-[#FD5555] p-5">
          <Text className="font-bold text-white">Add Trainer</Text>
        </Pressable>
      </View>
    </View>
  );
};

const TrainerScreen = ({ navigation }: { navigation: any }) => {
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} type="trainer" />}>
      <Tab.Screen name="Manage" component={ManageScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
    </Tab.Navigator>
  );
};

export default TrainerScreen;
