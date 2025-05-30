// WeightProgress.tsx
import { Entypo, FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import AddWeightPopup from './AddWeightPopup';
import WeightLossTracker from './WeightLossTrackerWithDetails';

interface WeightProgressProps {
  navigation: any;
  clientId: string;
  setClientId: (id: string) => void;
}

const WeightProgress = ({ navigation, clientId, setClientId }: WeightProgressProps) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [weight, setWeight] = useState(75);

  return (
    <>
      <View className="mb-4 flex-1 rounded-b-3xl bg-header_bg px-4 pb-6 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
          onPress={() => navigation.goBack()}>
          <FontAwesome name="chevron-left" size={18} color="white" />
        </TouchableOpacity>

        <View className="mb-4 flex-row items-center justify-between">
          <Text className=" text-4xl font-bold text-white">Progress</Text>
          <View className="flex-row items-center gap-4 space-x-4">
            <TouchableOpacity
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
              onPress={() => navigation.navigate('ClientAchievements')}>
              <Entypo name="trophy" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#2E2E2E]"
              onPress={() => setIsModalVisible(true)}>
              <Text className="text-3xl text-white">+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View className="mb-4 px-4">
        <WeightLossTracker clientId={clientId} />
      </View>

      {isModalVisible && (
        <AddWeightPopup
          onClose={() => setIsModalVisible(false)}
          onAdd={(weight: number) => setWeight(weight)}
          clientId={clientId}
        />
      )}
    </>
  );
};

export default WeightProgress;
