import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {Bar as ProgressBar} from 'react-native-progress';
import Colors from '~/constants/colors';
import textStyle from '~/components/textStyle';
import { SafeAreaView } from 'react-native-safe-area-context';

type HomeScreenProps = {
  navigation: NavigationProp<any>;
};

const HomeScreen = ({ navigation }: HomeScreenProps) => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.black }}>
      {/* Header Section */}
      <View style={{ height: '20%', backgroundColor: Colors.background }}>
        <View
          className="flex-1 flex-col p-4 pt-12"
          style={{
            backgroundColor: Colors.gray,
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
          }}>
          <View className="flex-row items-center justify-between">
            {/* Using textStyle with the required arguments */}
            <Text
              style={textStyle(
                14,
                '400',
                Colors.whiteShade,
                { marginTop: 0 },
                '400',
                Colors.whiteShade
              )}>
              Jan 12, 2025
            </Text>
            <TouchableOpacity onPress={() => console.log('Menu pressed')}>
              <Ionicons name="ellipsis-vertical" size={22} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>

          <View className="mt-4 flex-row items-center">
            <Image
              source={{ uri: 'https://api.samplefaces.com/face?width=150&n=1' }}
              style={{ width: 40, height: 40, borderRadius: 10, marginRight: 8 }}
            />
            <View>
              <Text
                style={textStyle(
                  18,
                  '600',
                  Colors.whiteShade,
                  { marginTop: 0 },
                  '600',
                  Colors.whiteShade
                )}>
                Hello, Adam
              </Text>
              <Text
                style={textStyle(
                  14,
                  '200',
                  Colors.whiteShade,
                  { marginTop: 0 },
                  '200',
                  Colors.whiteShade
                )}>
                34 Clients 12 Trainers
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView className="p-4" style={{ flex: 1, backgroundColor: Colors.black }}>
        {/* Dashboard Section */}
        <Text
          style={textStyle(
            16,
            '600',
            Colors.whiteShade,
            { marginTop: 0 },
            '600',
            Colors.whiteShade
          )}>
          Dashboard
        </Text>
        <View className="mt-3 flex-row justify-between">
          <View
            className="w-1/2 items-start rounded-xl  p-3"
            style={{ backgroundColor: Colors.darkbackground }}>
            <Text
              style={textStyle(
                20,
                '700',
                Colors.whiteShade,
                { marginTop: 0 },
                '700',
                Colors.whiteShade
              )}>
              14
            </Text>
            <Text
              style={textStyle(
                14,
                '300',
                Colors.whiteShade,
                { marginTop: 0 },
                '300',
                Colors.whiteShade
              )}>
              Total Trainers
            </Text>
          </View>
          <View
            className="ml-2 w-1/2 items-start rounded-xl p-3"
            style={{ backgroundColor: Colors.darkbackground }}>
            <Text
              style={textStyle(
                20,
                '700',
                Colors.whiteShade,
                { marginTop: 0 },
                '700',
                Colors.whiteShade
              )}>
              20
            </Text>
            <Text
              style={textStyle(
                14,
                '300',
                Colors.whiteShade,
                { marginTop: 0 },
                '300',
                Colors.whiteShade
              )}>
              Total Clients
            </Text>
          </View>
        </View>

        {/* Fees Management */}
        <View className="mt-4 rounded-xl  p-4" style={{ backgroundColor: Colors.darkbackground }}>
          <Text
            style={textStyle(
              13,
              '400',
              Colors.whiteShade,
              { marginTop: 0 },
              '400',
              Colors.whiteShade
            )}>
            Fees Management
          </Text>
          <ProgressBar
            progress={0.75} // 75% progress
            width={null}
            height={8}
            color="#FD5555"
            unfilledColor={Colors.gray}
            borderRadius={5}
            style={{ marginTop: 10, width: '100%' }}
          />
          <Text
            style={[
              textStyle(14, '600', Colors.whiteShade, { marginTop: 4 }, '600', Colors.whiteShade),
              { marginTop: 5 },
            ]}>
            75% Clients Paid
          </Text>
        </View>

        {/* Quick Actions */}
        <Text
          style={[
            textStyle(16, '600', Colors.whiteShade, { marginTop: 0 }, '600', Colors.whiteShade),
            { marginTop: 16 },
          ]}>
          Quick Actions
        </Text>
        {[
          { title: 'Add Trainer' ,nav: 'Trainer'},
          { title: 'Add Clients', nav:'Clients'},
          { title: 'Allocate Trainer to Client', nav : 'Trainer'},
          {title : 'Fees Management' , nav : 'Fees Management'}
        ].map((item, index) => (
          <TouchableOpacity
            key={index}
            className="mt-3 flex-row justify-between rounded-xl  px-3 py-6"
            style={{ backgroundColor: Colors.darkbackground }}
            onPress={() => navigation.navigate(item.nav)}>
            <Text
              style={textStyle(
                14,
                '500',
                Colors.whiteShade,
                { marginTop: 0 },
                '500',
                Colors.whiteShade
              )}>
              {item.title}
            </Text>
            <View style={{ padding: 4, backgroundColor: Colors.background, borderRadius: 7 }}>
              <Ionicons name="chevron-forward" size={18} color={Colors.whiteShade} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
