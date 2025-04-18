import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { AntDesign, Entypo, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ProfileScreen = ({navigation} : any) => {
  return (
    <View className="flex-1 bg-black">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="relative">
          <Image
            source={{ uri: 'https://true-elevate.com/wp-content/uploads/2024/12/1.jpg' }}
            className="h-64 w-full rounded-b-3xl"
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.7)', 'transparent']}
            className="absolute h-52 w-full"
          />
          <TouchableOpacity
            className="absolute left-4 top-12 rounded-xl bg-gray-400/60 p-2"
            onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity className="absolute right-4 top-12 rounded-xl bg-gray-400/60 p-2">
            <MaterialIcons name="more-vert" size={24} color="white" />
          </TouchableOpacity>

          <View className="relative">
            <View
              className="h-36 w-36 overflow-hidden rounded-2xl border-4 border-black"
              style={{
                transform: [{ translateX: -66 }],
                position: 'absolute',
                left: '50%',
                bottom: -48,
              }}>
              <Image
                source={{
                  uri: 'https://i0.wp.com/goldsgym.in/wp-content/uploads/2023/12/compress-strong-man-training-gym-min-scaled.jpg?fit=2560%2C1707&ssl=1',
                }}
                className="h-full w-full"
                resizeMode="cover"
              />
            </View>

            <View
              className="absolute -bottom-10 left-1/2 h-10 w-10 items-center justify-center rounded-md bg-gray-400/60"
              style={{
                transform: [{ translateX: -20 }, { translateY: 20 }],
              }}>
              <MaterialIcons name="mode-edit-outline" size={20} color="white" />
            </View>
          </View>
        </View>

        <View className="mt-16 items-center">
          <Text className="text-2xl font-semibold text-white">Pramoth Natarajan</Text>
        </View>

        <View className="mt-8 px-4">
          <Text className="mb-2 text-xl font-bold text-white">Personal Metrics</Text>
          <View className="rounded-4xl bg-gray-90/70 px-6 py-6">
            {[
              ['Fees', 'Fees Due', 'text-red-400'],
              ['Phone', '01234 56789'],
              ['Gender', 'Male'],
              ['Weight', '72 kg'],
              ['Height', '180 cm'],
            ].map(([label, value, color], index, arr) => (
              <View key={label}>
                <View className="flex-row gap-4 py-4">
                  <Text className="font-bold text-lg text-white">{label}:</Text>
                  <Text className={`font-semibold text-lg text-white ${color ? color : 'text-white'}`}>{value}</Text>
                </View>
                {index < arr.length - 1 && <View className="h-px bg-gray-400" />}
              </View>
            ))}
          </View>
        </View>

        <View className="mt-8 px-4">
          <View className="mb-2 flex-row justify-between">
            <Text className="text-2xl font-bold text-white">Goals</Text>
            <Text className="text-lg mr-2 font-semibold text-gray-400">Edit Goals</Text>
          </View>
          <View className="rounded-4xl bg-gray-90/70 px-4 py-4">
            <View className="pb-3">
              <Text className="text-lg text-gray-200">Weight</Text>
              <Text className="mt-1 text-[35px] font-bold text-white">60 kg</Text>
              <Text className="text-lg text-[#767676]">Lose 0.5 kg per week</Text>
            </View>
            <View className="my-3 h-px bg-gray-700" />
            <View>
              <Text className="text-lg text-gray-200">Daily Calories</Text>
              <Text className="mt-1 text-[35px] font-bold text-white">1680 kcal</Text>
              <Text className="text-lg text-[#767676]">Carbs 190g / Fat 40g / Protein 80g</Text>
            </View>
          </View>
        </View>

        <View className="mt-8 px-4">
          <Text className="mb-2 text-2xl font-bold text-white">Accessories</Text>
          <View className="rounded-2xl bg-gray-90/70 px-4 py-6">
            <Text className="text-white text-2xl font-semibold">Smart watch</Text>
          </View>
        </View>

        <View className="mb-6 mt-8 px-4">
          <Text className="mb-2 text-2xl font-bold text-white">Trainer Info</Text>
          <View className="rounded-2xl bg-gray-90/70 p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-3">
                <Image
                  source={require('~/constants/images/workout-bg.jpeg')}
                  className="h-24 w-24 rounded-4xl"
                  resizeMode="cover"
                />
                <View>
                  <Text className="font-semibold text-white text-2xl">Lucy</Text>
                  <View className="flex-row items-center">
                  <View className="mr-2 flex-row items-center">
                    <AntDesign name="star" size={16} color="#71FD55" />
                    <Text className="ml-2 text-lg font-bold text-gray-400"> 4.5 </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Entypo name="user" size={14} color="blue" />
                    <Text className="ml-2 text-lg font-bold text-gray-400">
                      20 Active Clients
                    </Text>
                  </View>
                </View>
                </View>
              </View>
              <View className="flex items-center rounded-xl bg-black/70 p-2">
              <Ionicons name="chevron-down" size={20} color="white" />
              </View>
            </View>
            <View className="my-4 h-px bg-gray-700" />
            <View className="flex-row justify-between">
              <TouchableOpacity className="mr-2 flex-1 items-center rounded-2xl bg-red-500 py-3">
                <Text className="font-semibold text-white text-xl">Contact Trainer</Text>
              </TouchableOpacity>
              <TouchableOpacity className="ml-2 flex-1 items-center rounded-2xl border border-white py-3">
                <Text className="font-semibold text-white text-xl">Rate this Trainer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
