import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { removeTrainer } from '~/api/admin/removeTrainer';
import AllocateTrainerModal from './AllocateTrainerModal';
import EditTrainerModal from './EditTrainerModal';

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
  const [editModalVisible, setEditModalVisible] = useState(false);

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

  const handleEditPress = () => {
    if (!trainerId) {
      Alert.alert('Error', 'No trainer selected');
      return;
    }
    setEditModalVisible(true);
  };

  const handleCloseAllocateModal = () => {
    console.log('Closing AllocateTrainerModal');
    setAllocateModalVisible(false);
  };

  const handleCloseEditModal = () => {
    setEditModalVisible(false);
  };

  const handleRemoveTrainer = async () => {
    if (!trainerId) {
      Alert.alert('Error', 'No trainer selected');
      return;
    }

    Alert.alert(
      'Remove Trainer',
      'Are you sure you want to remove this trainer? This will unassign all their clients.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeTrainer(trainerId.toString());
              Alert.alert('Success', 'Trainer removed successfully');
              onClose();
              navigation.goBack();
            } catch (error) {
              console.error('Error removing trainer:', error);
              Alert.alert('Error', 'Failed to remove trainer');
            }
          },
        },
      ]
    );
  };

  // Hide BottomSheet when modals are open
  if (allocateModalVisible) {
    return (
      <AllocateTrainerModal
        isVisible={allocateModalVisible}
        onClose={handleCloseAllocateModal}
        trainerId={trainerId ? trainerId.toString() : null}
      />
    );
  }

  if (editModalVisible) {
    return (
      <EditTrainerModal
        isVisible={editModalVisible}
        onClose={handleCloseEditModal}
        trainerId={trainerId ? trainerId.toString() : null}
      />
    );
  }

  if (!isVisible) return null;

  return (
    <Pressable
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
      }}
      onPress={onClose}>
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            {
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#393C43',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
            },
            animatedStyle,
          ]}>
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
            }}
            onPress={handleEditPress}>
            <Text style={{ color: '#fff', fontSize: 18 }}>Edit Trainer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={{ padding: 16 }} onPress={handleRemoveTrainer}>
            <Text style={{ color: '#FD5555', fontSize: 18 }}>Remove Trainer</Text>
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    </Pressable>
  );
};

export default BottomSheet;
