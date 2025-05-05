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
import CustomBottomSheet from '../components/CustomBottomSheet';
import tw from 'twrnc';
import { useState } from 'react';

type ClientProfileScreenProps = {
  navigation: NavigationProp<any>;
  route: {
    params: {
      isTrainer?: boolean;
    };
  };
};

type PlanCardProps = {
  title: string;
  plan: { name: string; imageUri: string } | {};
  onCardPress: () => void;
  onOptionsPress: () => void;
};

const PlanCard = ({ title, plan, onCardPress, onOptionsPress }: PlanCardProps) => {
  const hasPlan = Boolean((plan as any).name);

  return (
    <View style={{ marginTop: 10 }}>
      <Text style={textStyle(16, '600', Colors.whiteShade)}>{title}</Text>
      <View style={{ marginTop: 8, position: 'relative' }}>
        {hasPlan && (
          <Pressable
            style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}
            onPress={onOptionsPress}>
            <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
          </Pressable>
        )}
        <Pressable onPress={onCardPress}>
          {hasPlan ? (
            <>
              <Image
                source={{ uri: (plan as any).imageUri }}
                style={{ width: '100%', height: 200, borderRadius: 16 }}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '30%',
                  borderBottomLeftRadius: 16,
                  borderBottomRightRadius: 16,
                }}
              />
              <Text
                style={{
                  position: 'absolute',
                  bottom: 12,
                  left: 16,
                  fontSize: 20,
                  fontWeight: '700',
                  color: Colors.whiteShade,
                }}>
                {(plan as any).name}
              </Text>
            </>
          ) : (
            <View
              style={{
                width: '100%',
                height: 200,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: Colors.whiteShade,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Assign {title}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const ClientProfileScreen = ({ navigation, route }: ClientProfileScreenProps) => {
  const { isTrainer } = route.params;
  const clientData = {
    workoutPlan: {
      imageUri: 'https://api.samplefaces.com/face?width=150&n=2',
      name: 'Push-Pull-Leg',
    },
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
  const [showSheet, setShowSheet] = useState(false);

  // at top of component:
  const [workoutPlan, setWorkoutPlan] = useState<{ name: string; imageUri: string } | {}>(
    clientData.workoutPlan || {}
  );
  const [dietPlan, setDietPlan] = useState<{ name: string; imageUri: string } | {}>(
    clientData.dietPlan || {}
  );

  // to know which plan the bottom sheet is acting on:
  const [sheetPlanType, setSheetPlanType] = useState<'workout' | 'diet' | null>(null);

  // helper to open sheet in context:
  const openPlanSheet = (planType: 'workout' | 'diet') => {
    setSheetPlanType(planType);
    setShowSheet(true);
  };

  // navigate to EditPlanScreen (for both assign & edit):
  const navigateToEdit = (planType: 'workout' | 'diet', planObj: any) => {
    navigation.navigate(planType === 'workout' ? 'EditPlanScreen' : 'EditDiet', {
      plan: planObj,
    });
    setShowSheet(false);
  };

  // handle the three sheet actions:
  const onSheetAction = (action: 'edit' | 'assign' | 'remove') => {
    if (!sheetPlanType) return;
    const isWorkout = sheetPlanType === 'workout';
    const currPlan = isWorkout ? workoutPlan : dietPlan;

    if (action === 'remove') {
      isWorkout ? setWorkoutPlan({}) : setDietPlan({});
      setShowSheet(false);
    } else {
      // both 'edit' and 'assign' lead to the same screen
      navigateToEdit(sheetPlanType, currPlan);
    }
  };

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
              <PlanCard
                title="Workout Plan"
                plan={workoutPlan}
                onCardPress={() => navigateToEdit('workout', workoutPlan)}
                onOptionsPress={() => openPlanSheet('workout')}
              />

              <PlanCard
                title="Diet Plan"
                plan={dietPlan}
                onCardPress={() => navigateToEdit('diet', dietPlan)}
                onOptionsPress={() => openPlanSheet('diet')}
              />
            </>
          )}
        </View>
      </ScrollView>
      <CustomBottomSheet isVisible={showSheet} onClose={() => setShowSheet(false)}>
        <TouchableOpacity
          style={tw`p-4 border-b border-gray-500`}
          onPress={() => onSheetAction('edit')}>
          <Text style={tw`text-white text-lg`}>Edit Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={tw`p-4 border-b border-gray-500`}
          onPress={() => onSheetAction('assign')}>
          <Text style={tw`text-white text-lg`}>Assign Other Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4`} onPress={() => onSheetAction('remove')}>
          <Text style={tw`text-white text-lg`}>Remove Plan</Text>
        </TouchableOpacity>
      </CustomBottomSheet>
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
