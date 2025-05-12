import { View, Text, Image, ScrollView, TouchableOpacity, Pressable } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import textStyle from '~/components/textStyle';
import ProgressChart from '~/components/weightProgressChart';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import tw from 'twrnc';
import { useState } from 'react';
import CustomBottomSheet from '~/screens/admin/components/CustomBottomSheet';

const PlanCard = ({ title, plan, onCardPress, onOptionsPress } : any) => {
  const hasPlan = Boolean(plan?.name);

  return (
    <View style={tw`mt-4`}>
      <Text style={textStyle(16, '600', Colors.whiteShade)}>{title}</Text>
      <View style={tw`mt-2 relative`}>
        {hasPlan && (
          <Pressable style={tw`absolute top-2 right-2 z-10`} onPress={onOptionsPress}>
            <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
          </Pressable>
        )}
        <Pressable onPress={onCardPress}>
          {hasPlan ? (
            <>
              <Image source={{ uri: plan.imageUri }} style={tw`w-full h-50 rounded-xl`} />
              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.8)"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={tw`absolute bottom-0 left-0 right-0 h-[30%] rounded-b-xl`}
              />
              <Text style={tw`absolute bottom-3 left-4 text-white text-lg font-bold`}>
                {plan.name}
              </Text>
            </>
          ) : (
            <View style={tw`w-full h-50 rounded-xl border-2 border-white justify-center items-center`}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Assign {title}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const ClientProfile = ({ navigation, route } : any) => {
  const clientData = {
    workoutPlan: {},
    dietPlan: {
      imageUri: 'https://api.samplefaces.com/face?width=150&n=2',
      name: 'Basic Diet Plan',
    },
    name: 'Pramoth N',
    trainer: 'Sakthi',
    fee: 'Paid',
    points: 400,
    phone: '01932 56788',
    gender: 'Male',
    weight: '72 kg',
    height: '180 cm',
    profileImage: 'https://api.samplefaces.com/face?width=150&n=2',
  };

  const [showSheet, setShowSheet] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState(clientData.workoutPlan || {});
  const [dietPlan, setDietPlan] = useState(clientData.dietPlan || {});
  const [sheetPlanType, setSheetPlanType] = useState(null);

  const openPlanSheet = (planType: any) => {
    setSheetPlanType(planType);
    setShowSheet(true);
  };

  const navigateToEdit = (planType : any, planObj: any) => {
    navigation.navigate(planType === 'workout' ? 'EditPlanScreen' : 'EditDiet', { plan: planObj });
    setShowSheet(false);
  };

  const onSheetAction = (action : any) => {
    if (!sheetPlanType) return;
    const isWorkout = sheetPlanType === 'workout';
    const currPlan = isWorkout ? workoutPlan : dietPlan;

    if (action === 'remove') {
      isWorkout ? setWorkoutPlan({ imageUri: '', name: '' }) : setDietPlan({ imageUri: '', name: '' });
      setShowSheet(false);
    } else {
      navigateToEdit(sheetPlanType, currPlan);
    }
  };

  return (
    <View style={tw`flex-1 bg-black`}>
      <ScrollView>
        <LinearGradient
          colors={["rgba(253,85,85,0.4)", "rgba(17,18,20,0)"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={tw`px-4 pt-12 pb-4`}
        >
          <View style={tw`flex-row justify-between items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image source={{ uri: clientData.profileImage }} style={tw`w-30 h-30 rounded-lg`} />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData.name}</Text>
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData.trainer}
            </Text>
          </View>
        </LinearGradient>

        <View style={tw`flex-1 p-4 pb-2`}>
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View style={tw`bg-neutral-900 rounded-xl p-4 mt-2`}>
            {[
              ['Fee', clientData.fee],
              ['Points', clientData.points],
              ['Phone', clientData.phone],
              ['Gender', clientData.gender],
              ['Weight', clientData.weight],
              ['Height', clientData.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw`flex-row mb-2 border-b border-white/10 pb-1 gap-5`}>
                <Text style={textStyle(14, '600', Colors.whiteShade)}>{label}:</Text>
                <Text
                  style={textStyle(
                    14,
                    '600',
                    label === 'Fee' && value === 'Paid' ? 'green' : Colors.whiteShade
                  )}>
                  {value}
                </Text>
              </View>
            ))}
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <View style={tw`bg-neutral-900 rounded-xl p-4 mt-2`}>
            <ProgressChart />
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-neutral-900 rounded-xl mt-2`}>
            <AttendanceCalendar />
          </View>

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
        </View>
      </ScrollView>
      <CustomBottomSheet isVisible={showSheet} onClose={() => setShowSheet(false)}>
        <TouchableOpacity style={tw`p-4 border-b border-gray-500`} onPress={() => onSheetAction('edit')}>
          <Text style={tw`text-white text-lg`}>Edit Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4 border-b border-gray-500`} onPress={() => onSheetAction('assign')}>
          <Text style={tw`text-white text-lg`}>Assign Other Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={tw`p-4`} onPress={() => onSheetAction('remove')}>
          <Text style={tw`text-white text-lg`}>Remove Plan</Text>
        </TouchableOpacity>
      </CustomBottomSheet>
    </View>
  );
};

export default ClientProfile;