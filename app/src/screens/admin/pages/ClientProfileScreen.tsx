import { View, Text, Image, ScrollView, TouchableOpacity, Pressable, Alert, TextInput } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import textStyle from '~/components/textStyle';
import ProgressChart from '~/components/weightProgressChart';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import tw from 'twrnc';

const ClientProfile = ({ navigation, route }: any) => {
  
  const { clientId, clientData } = route.params;

  return (
    <View style={tw`flex-1 bg-black`}>
      <ScrollView>
        <LinearGradient
          colors={['rgba(253,85,85,0.4)', 'rgba(17,18,20,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={tw`px-4 pt-12 pb-4`}>
          <View style={tw`flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image source={{ uri: clientData?.profilePicture }} style={tw`w-40 h-40 rounded-3xl`} />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData?.name}</Text>
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData?.trainerName}
            </Text>
          </View>
        </LinearGradient>

        <View style={tw`flex-1 p-4 pb-2`}>
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View className={`bg-gray-90 rounded-4xl p-4 mt-2 gap-2`}>
            {[
              ['Phone', clientData?.phone],
              ['Gender', clientData?.gender],
              ['Weight', clientData?.weight],
              ['Height', clientData?.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw` mb pb-1 gap-5`}>
                <View className='flex-1 flex-row'>
                <Text style={textStyle(18, '800', Colors.whiteShade)}>{label}:</Text>
                <Text style={textStyle(18, '700', Colors.whiteShade)}>{value}</Text>
                </View>
                {label !== 'Height'  && <View className='w-full h-px bg-gray-400'/> }
              </View>
            ))}
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <View style={tw`bg-neutral-900 rounded-xl p-4 mt-2`}>
            <ProgressChart />
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-neutral-900 rounded-xl mt-2`}>
            <AttendanceCalendar clientId={clientId}/>
          </View>
          
        </View>
      </ScrollView>
    </View>
  );
};

export default ClientProfile;