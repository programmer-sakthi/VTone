import { View, Text, Pressable } from 'react-native';
import React from 'react';

const FilterFeesData = ({
  filter,
  setFilter,
  closeTab,
}: {
  filter: string;
  setFilter: (filterType: string) => void;
  closeTab: (args: boolean) => void;
}) => {
  return (
    <View className="min-w-56 flex-1 items-start justify-between rounded-3xl bg-gray-800 p-2 pl-6">
      <Pressable
        className={`hover w-full flex-row items-center border-b-2 border-[#9EA0A5] bg-transparent p-2 ${filter === 'all' ? 'opacity-30' : ''}`}
        onPress={() => {
          setFilter('all');
          closeTab(false);
        }}>
        <Text className="text-lg font-semibold text-white">All</Text>
      </Pressable>
      <Pressable
        className={`w-full flex-row items-center border-b-2 border-[#9EA0A5] bg-transparent p-2 ${filter === 'paid' ? 'opacity-30' : ''}`}
        onPress={() => {
          setFilter('paid');
          closeTab(false);
        }}>
        <Text className="text-lg font-semibold text-white">Paid</Text>
      </Pressable>
      <Pressable
        className={`w-full flex-row items-center bg-transparent p-2 ${filter === 'unpaid' ? 'opacity-30' : ''}`}
        onPress={() => {
          setFilter('unpaid');
          closeTab(false);
        }}>
        <Text className="text-lg font-semibold text-white">Unpaid</Text>
      </Pressable>
    </View>
  );
};

export default FilterFeesData;
