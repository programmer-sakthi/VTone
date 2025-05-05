import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import tw from 'twrnc';

const CustomBottomSheet = ({
  isVisible,
  onClose,
  children,
}: {
  isVisible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  const translateY = useSharedValue(300);

  useEffect(() => {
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

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          tw`absolute bottom-0 left-0 right-0 bg-[#393C43] rounded-t-3xl p-5`,
          animatedStyle,
        ]}>
        <View style={tw`w-12 h-1.5 bg-[#D9D9D9] self-center mb-4 rounded-full`} />
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

export default CustomBottomSheet;
