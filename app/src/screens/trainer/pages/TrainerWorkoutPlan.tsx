import { View, Text, TextInput, ScrollView, Pressable, Image } from 'react-native';
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const TrainerWorkoutPlan = ({ navigation }: any) => {
  return (
    <View className="flex-1  bg-black px-4 pt-6">
      <View className="mb-4 flex-row items-center rounded-4xl bg-[#393C43] px-4 py-3">
        <TextInput
          placeholder="Search Plans"
          placeholderTextColor="#999"
          className="flex-1 text-xl font-semibold text-white"
        />
        <Ionicons name="search" size={24} color="white" />
      </View>
      <Text className="mb-4 ml-2 text-xl font-bold text-white">Workout Plans</Text>
      <ScrollView className="flex-1">
        {/* "https://foodish-api.herokuapp.com/images/burger/burger13.jpg */}
        {[1, 2, 3].map((item) => (
          <Pressable
            className="relative mt-6 px-6"
            onPress={() => navigation.navigate('Diet Plan')}
            key={item}>
            <Image
              source={{
                uri: 'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg?cs=srgb&dl=pexels-victorfreitas-841130.jpg&fm=jpg',
              }}
              className="h-80 w-full rounded-3xl"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.8)']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
            />
            <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
              Workout plan - {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

export default TrainerWorkoutPlan;
