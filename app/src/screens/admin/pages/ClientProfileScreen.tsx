import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Pressable,
} from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient'; // Updated to Expo's linear gradient

import textStyle from '~/components/textStyle';
import ProgressChart from '~/components/weightProgressChart';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';

type ClientProfileScreenProps = {
  navigation: NavigationProp<any>;
  route: {
    params: {
      isTrainer?: boolean;
    };
  };
};

const ClientProfileScreen = ({ navigation, route }: ClientProfileScreenProps) => {
  const { isTrainer } = route.params;
  const clientData = {
    name: 'Mäsiee Kurisu',
    trainer: 'Yowane Lacy',
    fee: 'Paid',
    points: 400,
    phone: '01932 56788',
    gender: 'Male',
    weight: '72 kg',
    height: '180 cm',
    profileImage: 'https://api.samplefaces.com/face?width=150&n=2',
    weightLossGoal: 60,
    currentWeight: 75.5,
    attendance: {
      present: 12,
      absent: 19,
      month: 'January 2025',
      dates: [
        { date: 1, status: 'present' },
        { date: 2, status: 'absent' },
        { date: 3, status: 'absent' },
        { date: 4, status: 'present' },
        { date: 5, status: 'present' },
        { date: 6, status: 'absent' },
        { date: 7, status: 'absent' },
        { date: 8, status: 'present' },
        { date: 9, status: 'present' },
        { date: 10, status: 'absent' },
        { date: 11, status: 'absent' },
        { date: 12, status: 'present' },
        { date: 13, status: 'present' },
        { date: 14, status: 'absent' },
        { date: 15, status: 'absent' },
        { date: 16, status: 'present' },
        { date: 17, status: 'present' },
        { date: 18, status: 'absent' },
        { date: 19, status: 'absent' },
        { date: 20, status: 'present' },
        { date: 21, status: 'present' },
        { date: 22, status: 'absent' },
        { date: 23, status: 'absent' },
        { date: 24, status: 'present' },
        { date: 25, status: 'present' },
        { date: 26, status: 'present' },
        { date: 27, status: 'absent' },
        { date: 28, status: 'absent' },
        { date: 29, status: 'present' },
        { date: 30, status: 'present' },
        { date: 31, status: 'present' },
        // ... add the rest as needed
      ],
    },
  };

  const weightLossProgress = 0.25;

  return (
    <View style={{ flex: 1, backgroundColor: Colors.black }}>
      {/* Header with Gradient Background */}
      <ScrollView>
        <LinearGradient
          colors={['rgba(253,85,85,0.4)', 'rgba(17,18,20,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{
            paddingHorizontal: 16,
            paddingTop: 48,
            paddingBottom: 16,
          }}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => console.log('More options pressed')}>
              <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={styles.profileContainer}>
            <Image source={{ uri: clientData.profileImage }} style={styles.profileImage} />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData.name}</Text>
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData.trainer}
            </Text>
          </View>
        </LinearGradient>

        {/* Main Content */}
        <View style={{ flex: 1, padding: 16, paddingBottom: 10 }}>
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View style={styles.metricsContainer}>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Fee:</Text>
              <Text
                style={textStyle(
                  14,
                  '600',
                  clientData.fee === 'Paid' ? 'green' : Colors.whiteShade
                )}>
                {clientData.fee}
              </Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Points:</Text>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>{clientData.points}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Phone:</Text>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>{clientData.phone}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Gender:</Text>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>{clientData.gender}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Weight:</Text>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>{clientData.weight}</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>Height:</Text>
              <Text style={textStyle(14, '600', Colors.whiteShade)}>{clientData.height}</Text>
            </View>
          </View>
          <Text style={[textStyle(16, '600', Colors.whiteShade), { marginTop: 10 }]}>Progress</Text>
          <View style={styles.chartContainer}>
            <ProgressChart />
          </View>
          <Text style={[textStyle(16, '600', Colors.whiteShade), { marginTop: 10 }]}>
            Attendance
          </Text>
          <View style={[styles.chartContainer, { marginBottom: 10, padding: 0 }]}>
            <AttendanceCalendar />
          </View>
          {isTrainer && (
            <>
              <Text style={[textStyle(16, '600', Colors.whiteShade), { marginTop: 10 }]}>
                Workout Plan
              </Text>
              <Pressable className=" mt-2 " onPress={() => navigation.navigate('WorkoutPlan')}>
                <Image
                  source={{
                    uri: 'https://sm.askmen.com/askmen_me/article/h/how-to-bui/how-to-build-the-best-weekly-workout-routine_crcb.jpg',
                  }}
                  className="h-80 w-full rounded-3xl"
                />
                {/* <View className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg bg-black/50" /> */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-lg"
                />

                <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
                  Chest & Triceps
                </Text>
              </Pressable>

              <Text style={[textStyle(16, '600', Colors.whiteShade), { marginTop: 10 }]}>
                Diet Plan
              </Text>

              <Pressable className=" mt-2 " onPress={() => navigation.navigate('DietPlan')}>
                <Image
                  source={{
                    uri: 'https://www.beyond-nutrition.ae/wp-content/uploads/2023/03/meal-planning-notepad-food-assortment.jpg',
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
                  Your Diet Plan
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ClientProfileScreen;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
    gap: 6,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  metricsContainer: {
    backgroundColor: Colors.darkbackground,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 8,
    gap: 20,
    borderBottomColor: 'white',
    borderBottomWidth: 0.25,
    paddingBottom: 5,
  },
  chartContainer: {
    backgroundColor: Colors.darkbackground,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
});
