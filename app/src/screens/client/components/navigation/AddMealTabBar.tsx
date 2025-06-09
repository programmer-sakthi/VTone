import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';

const AddMealTabBar = ({ searchQuery, setSearchQuery, state, navigation }: any) => {
  
  return (
    <View className="bg-body_bg ">
      <View className="rounded-b-3xl bg-header_bg p-4 pt-12">
        <TouchableOpacity
          className="mb-4 h-10 w-10 items-center justify-center rounded-xl bg-[#1f1f23]"
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <Text className="mb-4 text-3xl font-bold text-white">Add Meal</Text>

        <View className="mb-4 flex-row items-center rounded-xl bg-[#111214] px-4 py-3">
          <TextInput
            placeholder="Search food..."
            placeholderTextColor="#999"
            className="flex-1 text-lg text-white"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <Ionicons name="search" size={24} color="white" />
        </View>
          <View className="rounded-b-4xl bg-header_bg p-1">
            <View className="flex-row rounded-2xl bg-transparent p-2 gap-3">
              {state.routes.map((route: any, index: number) => {
                const isFocused = state.index === index;

                return (
                  <TouchableOpacity
                    key={route.key}
                    onPress={() => navigation.navigate(route.name)}
                    className={`h-14 flex-1 items-center justify-center rounded-2xl p-3 ${isFocused ? 'bg-red-500' : 'bg-gray-90'}`}>
                    <Text
                      className={`text-center text-xl font-bold ${isFocused ? 'text-white' : 'text-gray-300'}`}>
                      {route.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    // </View>
  );
};

export default AddMealTabBar;
