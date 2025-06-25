import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { Entypo } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import textStyle from '~/components/textStyle';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useContext, useMemo } from 'react';
import Colors from '~/constants/colors';
import moment from 'moment';

export default function TrainerHome({ navigation }: any) {
  const { clients, trainerDetails, workoutPlans, dietPlans, workoutData } =
    useContext(TrainerContext);
  const todayDate = useMemo(() => moment().format('MMM DD, YYYY'), []);

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="flex h-56 flex-col">
        <View className="pb6 flex-1 flex-col rounded-b-4xl bg-header_bg p-4 pt-12">
          <View className="mt-6 flex-row items-center justify-between">
            <Text className="text-xl  text-gray-400">{todayDate}</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {/* <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-2xl bg-[#0000004D]"
                onPress={() => navigation.navigate('Notification')}>
                <Ionicons name="notifications-outline" size={24} color={Colors.whiteShade} />
              </TouchableOpacity> */}
              {/* <TouchableOpacity
                onPress={() => console.log('home menu pressed')}
                className="h-14 w-14 items-center justify-center rounded-2xl bg-[#0000004D]">
                <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
              </TouchableOpacity> */}
            </View>
          </View>

          <View className="">
            <TouchableOpacity className='mt-4 w-full flex-row justify-between items-center gap-4' onPress={() => navigation.navigate('My Profile', { trainerDetails })}>
              <View className='flex-row items-center'>
                <Image
                source={{
                  uri: trainerDetails?.profilePicture,
                }}
                className="h-20 w-20 rounded-3xl"
              />
            
            <View className="ml-2">
              <Text className="text-3xl  text-white">
                Hello, {trainerDetails?.trainerName || 'Trainer'}
              </Text>
              <Text className="text-base font-bold text-gray-400">
                {clients.length} Clients Assigned
              </Text>
            </View>
            </View>

            <Text className="text-2xl text-white">
              <Entypo name="chevron-right" size={28} color="white" />
            </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView className="mt-5 h-full flex-1 bg-black px-5">
        <Text style={textStyle(16, '600', Colors.whiteShade)}>Dashboard</Text>
        <View className="mt-3 flex-row justify-between  gap-x-6 text-center">
          <Pressable
            className="flex-1 items-start rounded-3xl p-6 text-center"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('WorkoutPlan')}>
            <Text style={textStyle(30, '700', Colors.whiteShade)}>{workoutPlans.length}</Text>
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Workout Plans</Text>
          </Pressable>

          <Pressable
            className="flex-1 items-start rounded-3xl p-6"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Diet Plan')}>
            <Text style={textStyle(30, '700', Colors.whiteShade)}>{dietPlans.length}</Text>
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Diet Plans</Text>
          </Pressable>
        </View>
        <View className="mt-5 w-full ">
          <Pressable
            className=" flex-1  items-start rounded-3xl p-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('All Exercise')}>
            <Text style={textStyle(28, '700', Colors.whiteShade)}>{workoutData.length}</Text>
            <Text style={textStyle(18, '500', Colors.whiteShade)}>Exercise</Text>
          </Pressable>
        </View>

        <View className="mb-10 mt-5 flex-row flex-wrap justify-between">
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Clients</Text>

          {clients.map((client) => (
            <Pressable
              key={client.id}
              className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
              onPress={() => navigation.navigate('ClientProfile', { clientId: client.id })}>
              <View className="mr-3 h-24 w-24 overflow-hidden rounded-2xl bg-gray-300">
                <Image
                  source={{
                    uri: client.profilePicture,
                  }}
                  className="h-full w-full"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-white">{client.name}</Text>
                <View className="mt-4 flex-row items-center">
                  <Ionicons name="call-outline" size={15} color="#71FD55" />
                  <Text className="ml-2 " style={textStyle(13, '500', '#9EA0A5')}>
                    {client.phone || 'N/A'}
                  </Text>
                </View>
              </View>
              <View className="rounded-xl bg-[#111214] p-2">
                <Ionicons name="chevron-forward" size={20} color={Colors.whiteShade} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
