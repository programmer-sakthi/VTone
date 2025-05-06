import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import AllocateTrainerModal from './AllocateTrainerModal';

const BottomSheet = ({
  navigation,
  isVisible,
  onClose,
  trainerId,
}: {
  navigation: any;
  isVisible: boolean;
  onClose: () => void;
  trainerId: number | null;
}) => {
  const translateY = useSharedValue(300);
  const [allocateModalVisible, setAllocateModalVisible] = useState(false);

  useEffect(() => {
    console.log('BottomSheet - isVisible:', isVisible, 'trainerId:', trainerId);
    translateY.value = withSpring(isVisible ? 0 : 300, { damping: 15 });
  }, [isVisible]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 50) {
        runOnJS(onClose)();
      } else {
        translateY.value = withSpring(0, { damping: 15 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleAllocatePress = () => {
    if (!trainerId) {
      Alert.alert('Error', 'No trainer selected');
      return;
    }
    console.log('Opening AllocateTrainerModal with trainerId:', trainerId);
    setAllocateModalVisible(true);
  };

  const handleCloseAllocateModal = () => {
    console.log('Closing AllocateTrainerModal');
    setAllocateModalVisible(false);
  };

  // Hide BottomSheet when modal is open
  if (allocateModalVisible) {
    return (
      <AllocateTrainerModal
        isVisible={allocateModalVisible}
        onClose={handleCloseAllocateModal}
        trainerId={trainerId ? trainerId.toString() : null}
      />
    );
  }

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#393C43',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 20,
        }}>
        <View
          style={{
            width: 48,
            height: 6,
            backgroundColor: '#D9D9D9',
            alignSelf: 'center',
            marginBottom: 16,
            borderRadius: 9999,
          }}
        />

        <TouchableOpacity
          style={{
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: '#666',
          }}
          onPress={() => navigation.navigate('TrainerProfile', { trainerId: trainerId })}>
          <Text style={{ color: '#fff', fontSize: 18 }}>View Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: '#666',
          }}
          onPress={handleAllocatePress}>
          <Text style={{ color: '#fff', fontSize: 18 }}>Allocate to</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            padding: 16,
            borderBottomWidth: 1,
            borderBottomColor: '#666',
          }}>
          <Text style={{ color: '#fff', fontSize: 18 }}>Edit Trainer</Text>
        </TouchableOpacity>

        <TouchableOpacity style={{ padding: 16 }}>
          <Text style={{ color: '#fff', fontSize: 18 }}>Remove Trainer</Text>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
};

export default BottomSheet;
