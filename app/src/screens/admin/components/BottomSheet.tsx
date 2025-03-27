import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS } from "react-native-reanimated";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import tw from "twrnc";

const BottomSheet = ({ navigation, isVisible, onClose ,trainerId}: {navigation:any, isVisible: boolean; onClose: () => void ,trainerId: number | null}) => {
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
        ]}
      >
        <View style={tw`w-12 h-1.5 bg-[#D9D9D9] self-center mb-4 rounded-full`} />

        <TouchableOpacity style={tw`p-4 border-b border-gray-500`}
          onPress={() => navigation.navigate('TrainerProfile', { trainerId: trainerId })}
        >
          <Text style={tw`text-white text-lg`}>Viwe Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4 border-b border-gray-500`}>
          <Text style={tw`text-white text-lg`}>Allocate to</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4 border-b border-gray-500`}>
          <Text style={tw`text-white text-lg`}>Edit Trainer</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4`}>
          <Text style={tw`text-white text-lg`}>Remove Trainer</Text>
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
};

export default BottomSheet;
