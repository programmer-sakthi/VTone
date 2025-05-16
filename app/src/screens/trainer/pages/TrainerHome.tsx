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
import { Ionicons } from '@expo/vector-icons';
import textStyle from '~/components/textStyle';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { useContext, useMemo } from 'react';
import Colors from '~/constants/colors';
import moment from 'moment';

export default function TrainerHome({ navigation }: any) {
  const { clients, trainerDetails, workoutPlans, dietPlans, workoutData } = useContext(TrainerContext); // use workoutData
  const todayDate = useMemo(() => moment().format('MMM DD, YYYY'), []);

  return (
    <SafeAreaView className="bg-black flex-1">
      <View className="flex flex-col h-56">
        <View
          className="flex-1 flex-col p-4 pt-12"
          style={{
            backgroundColor: Colors.gray,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-gray-400">{todayDate}</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {/* <TouchableOpacity
                className="h-14 w-14 items-center justify-center rounded-2xl bg-[#0000004D]"
                onPress={() => navigation.navigate('Notification')}>
                <Ionicons name="notifications-outline" size={24} color={Colors.whiteShade} />
              </TouchableOpacity> */}
              <TouchableOpacity
                onPress={() => console.log("home menu pressed")}
                className="h-14 w-14 items-center justify-center rounded-2xl bg-[#0000004D]">
                <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
              </TouchableOpacity>
            </View>
          </View>

          <View className="mt-4 flex-row items-center gap-4">
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('TrainerProfileEdit', { trainerDetails })
              }>
              <Image
                source={{
                  uri: trainerDetails?.profilePicture,
                }}
                className="h-24 w-24 rounded-3xl"
              />
            </TouchableOpacity>
            <View>
              <Text className="text-xl font-bold text-white">
                Hello, {trainerDetails?.trainerName || 'Trainer'}
              </Text>
              <Text className="text-lg font-bold text-gray-400">{clients.length} Clients Assigned</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="mt-5 h-full flex-1 bg-black px-5">
        <Text style={textStyle(16, '600', Colors.whiteShade)}>Dashboard</Text>
        <View className="mt-3 flex-row justify-between flex-wrap gap-y-4">
          <Pressable
            className="w-2/5 items-start rounded-3xl p-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('WorkoutPlan')}>
            <Text style={textStyle(30, '700', Colors.whiteShade)}>{workoutPlans.length}</Text>
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Workout Plans</Text>
          </Pressable>
          <Pressable
            className="w-2/5 items-start rounded-3xl p-5"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('Diet Plan')}>
            <Text style={textStyle(30, '700', Colors.whiteShade)}>{dietPlans.length}</Text>
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Diet Plans</Text>
          </Pressable>
          <Pressable
            className="w-2/5 items-start rounded-3xl p-5 mt-4"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate('ExerciseList')}>
            <Text style={textStyle(30, '700', Colors.whiteShade)}>{workoutData.length}</Text>
            <Text style={textStyle(16, '500', Colors.whiteShade)}>Exercises</Text>
          </Pressable>
        </View>

        <View className="mt-5 flex-row flex-wrap justify-between">
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Clients</Text>

          {clients.map((client) => (
            <Pressable
              key={client.id}
              className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-[#24262BB2] p-4"
              onPress={() => navigation.navigate('ClientProfile', { clientId: client.id })}>
              <View className="mr-3 h-20 w-20 overflow-hidden rounded-2xl bg-gray-300">
                <Image
                  source={{
                    uri: client.profilePicture,
                  }}
                  className="h-full w-full"
                />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-white">{client.name}</Text>
                <View className="mt-1 flex-row items-center">
                  <Ionicons name="call" size={14} color="#71FD55" />
                  <Text className="ml-2 text-sm text-gray-300">{client.phone || 'N/A'}</Text>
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
