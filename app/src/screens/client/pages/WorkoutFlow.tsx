import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Dimensions,
  TouchableOpacity,
  GestureResponderEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WorkoutDetails from '../components/WorkoutDetails';
import LogWorkoutPopup from '../components/LogWorkoutPopup';

const SCREEN_HEIGHT = Dimensions.get('window').height;

const WorkoutFlow = ({ navigation }: any) => {
  const [showWorkoutDetails, setShowWorkoutDetails] = useState(false);
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const touchStartY = useRef(0);

  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const [isModelVisible, setIsModelVisible] = useState(false);
  const onClose = () => {
    setIsModelVisible(false);
  };
  const onAdd = (data: { weight: string; reps: string }) => {
    console.log('Data received:', data);
    onClose();
  };

  const workoutData = {
    name: 'Incline Dumbbell Press',
    sets: '1st',
    rest: '1',
    reps: '15',
  };

  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else if (!isRunning && interval) {
      clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning]);

  const showWorkout3Panel = () => {
    setShowWorkoutDetails(true);
    Animated.timing(translateY, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const hideModelPanel = () => {
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowWorkoutDetails(false));
  };

  const handleTouchStart = (e: GestureResponderEvent) => {
    touchStartY.current = e.nativeEvent.pageY;
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    const deltaY = e.nativeEvent.pageY - touchStartY.current;
    if (deltaY < -80) {
      showWorkout3Panel();
    }
  };

  return (
    <View className="flex-1 bg-[#111214]">
      <TouchableOpacity
        className="absolute left-6 top-12 z-10 h-10 w-10 items-center justify-center rounded-xl bg-gray-600/60"
        onPress={() => navigation.goBack()}>
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>
      <View
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex-1 justify-start">
        <Image
          source={require('~/constants/images/workout-flow.jpeg')}
          className="absolute h-[700px] w-full"
          resizeMode="cover"
        />
        <View className="absolute inset-0 bg-black/40" />

        <View className="absolute top-1/2 h-full w-full rounded-t-3xl bg-[#111214] px-4 pb-12 pt-12">
          <Text className="text-center text-3xl font-bold text-white">{workoutData.name}</Text>

          <Text className="mt-5 text-center text-5xl font-bold text-white">
            {formatTime(seconds)}
          </Text>
          <View className=" mt-6 rounded-2xl bg-gray-90 px-6 py-4">
            <View className="mt-6 flex-row items-center justify-around">
              <View className="items-center">
                <Text className="text-base text-xl font-bold text-white">{workoutData.sets}</Text>
                <Text className="mt-1 text-sm text-gray-400">Set</Text>
              </View>
              <View className="h-full w-px bg-white" />
              <View className="items-center">
                <Text className="text-base text-xl font-bold text-white">
                  {workoutData.rest} min
                </Text>
                <Text className="mt-1 text-sm text-gray-400">Rest in between</Text>
              </View>

              <View className="h-full w-px bg-white" />
              <View className="items-center">
                <Text className="text-base text-xl font-bold text-white">{workoutData.reps}</Text>
                <Text className="mt-1 text-sm text-gray-400">Reps</Text>
              </View>
            </View>

            <Text className="mt-6 text-center text-xs font-semibold text-red-500">
              VIEW FULL SET
            </Text>
          </View>
          <View className="mt-12 h-px w-full bg-white"></View>
          <View className="mt-10 flex-row items-center justify-between px-12">
            <TouchableOpacity className="h-12 w-12 items-center justify-center rounded-xl bg-gray-600/60"
              onPress={() => setIsModelVisible(true)}>
              <Ionicons name="chevron-back" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              className="h-20 w-20 items-center justify-center rounded-full bg-red-500"
              onPress={toggleTimer}>
              <Ionicons name={isRunning ? 'pause' : 'play'} size={30} color="white" />
            </TouchableOpacity>

            <TouchableOpacity className="h-12 w-12 items-center justify-center rounded-xl bg-gray-600/60"
              onPress={() => setIsModelVisible(true)}>
              <Ionicons name="chevron-forward" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View className="mt-8 flex-row items-center justify-center">
            <Text className="mr-2 text-center text-white">SWIPE UP TO VIEW DETAILS</Text>
            <Ionicons name="chevron-down" size={20} color="white" />
          </View>
        </View>
      </View>
    {isModelVisible && (
   <LogWorkoutPopup onClose={onClose} onAdd={onAdd} />
    )}
      {showWorkoutDetails && (
        <WorkoutDetails
          translateY={translateY}
          hideModelPanel={hideModelPanel}
          workoutData={workoutData}
        />
      )}
    </View>
  );
};

export default WorkoutFlow;
