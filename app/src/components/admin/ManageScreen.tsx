import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import BottomSheet from '~/screens/admin/components/BottomSheet';

const ManageScreen = ({ navigation }: { navigation: any }) => {
  const [isSheetVisible, setSheetVisible] = useState<boolean>(false);
  const [trainerId, setTrainerId] = useState<number | null>(null);

  return (
    <View className="flex-1 items-center justify-center bg-[#111214]">
      <Text className="text-white">Manage Trainer</Text>
      {[1, 2, 3, 4].map((id) => (
        <Pressable
          key={id}
          className="rounded-md bg-blue-500 p-4"
          onPress={() => {
            setSheetVisible(true);
            setTrainerId(id);
          }}>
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

export default ManageScreen;
