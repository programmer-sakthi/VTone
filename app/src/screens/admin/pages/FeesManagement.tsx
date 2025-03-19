import { View, Text, Pressable, FlatList, Image, Button, TouchableOpacity } from 'react-native';
import data from '../data/feesdata';
import { Feather, FontAwesome } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import FilterFeesData from '../components/FilterFeesData';
import { FeesDataType } from '~/types/FeesType';

const FeesManagement = () => {
  const [filter, setFilter] = useState<string>('all');
  const [showFilter, setShowFilter] = useState<boolean>(false);
  const [filteredData, setFilteredData] = useState<FeesDataType[]>();

  useEffect(() => {
    if (filter === 'all') {
      setFilteredData(data);
    } else {
      setFilteredData(data.filter((item : FeesDataType) => item.status === filter));
    }
  }, [filter]);
  return (
    <View className="flex-1 gap-0 bg-black relative">
      <View className="w-full flex-row justify-between bg-black pl-4 pr-4 pt-4">
        <Text className="mt-2 text-2xl font-semibold text-white">Clients</Text>
        <Pressable className="flex-row items-center rounded-lg bg-transparent p-2" onPress={()=> setShowFilter(true)}>
          <Text className="text-lg font-semibold text-white">Filter</Text>
          <Feather name="filter" size={24} color="white" />
        </Pressable>
      </View>
      {showFilter && (
        <View className="absolute  right-2 top-16 z-10 rounded-lg">
          <FilterFeesData filter={filter} setFilter={setFilter} closeTab={setShowFilter}/>
        </View>
      )}
      <View className="flex-1 rounded-t-3xl bg-transparent pl-4 pr-4">
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View className=" my-2 flex gap-4 rounded-2xl bg-[#222] p-4">
              <View className="flex-row justify-between">
                <Image
                  source={{
                    uri: 'https://i.pinimg.com/originals/07/33/ba/0733ba760b29378474dea0fdbcb97107.png',
                  }}
                  className="h-20 w-20 rounded-lg"
                />
                <View className="ml-4 flex-1">
                  <Text className="mt-2 text-2xl font-semibold text-white">{item.name}</Text>
                  <View className="mt-4 flex-row items-center gap-4">
                    <FontAwesome name="phone" size={18} color="#71FD55" />
                    <Text className="text-lg font-semibold text-white">{item.phone}</Text>
                  </View>
                </View>
              </View>
              <View className="w-9/10 h-px bg-white" />
              <View className="flex-row justify-between">
                {item.status === 'paid' ? (
                  <Text className="mt-1 text-lg font-semibold text-[#71FD55]">Fees paid</Text>
                ) : (
                  <Text className="mt-1 text-lg font-semibold text-red-500">
                    {(() => {
                      const diff =
                        new Date(Date.parse(item.dueDate)).getTime() - new Date().getTime();
                      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
                      return days < 0 ? 'Overdue' : days + ' days left to  fees date';
                    })()}
                  </Text>
                )}

                <TouchableOpacity
                  disabled={item.status === 'paid'}
                  className={`rounded-lg p-2 pl-4 pr-4 ${
                    item.status === 'paid' ? 'bg-red-500' : 'bg-red-600'
                  }`}
                  onPress={() => {
                    alert('Notification sent');
                  }}>
                  <Text className="text-center text-lg font-semibold text-white">Remaind</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    </View>
  );
};

export default FeesManagement;
