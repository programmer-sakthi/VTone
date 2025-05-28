import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import tw from 'twrnc';
import { removeClientPlan } from '~/api/trainer/RemoveClientPlan';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import textStyle from '~/components/textStyle';
import Colors from '~/constants/colors';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import CustomBottomSheet from '~/screens/admin/components/CustomBottomSheet';
import WeightLossTracker from '~/screens/client/components/Progress/WeightLossTrackerWithDetails';

const PlanCard = ({ title, plan, onOptionsPress, navigation, clientId }: any) => {
  const hasPlan = Boolean(plan?.workoutPlanName || plan?.dietPlanName);

  return (
    <View style={tw`mt-4`}>
      <Text style={textStyle(16, '600', Colors.whiteShade)}>{title}</Text>
      <View style={tw`mt-2 relative`}>
        {hasPlan && (
          <Pressable style={tw`absolute top-2 right-2 z-10`} onPress={onOptionsPress}>
            <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
          </Pressable>
        )}
        <Pressable>
          {hasPlan ? (
            <>
              <Image
                source={{ uri: plan.imageUri || plan.workoutPlanPicture || plan.dietPlanPicture }}
                style={tw`w-full h-50 rounded-xl`}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={tw`absolute bottom-0 left-0 right-0 h-[30%] rounded-b-xl`}
              />
              <Text style={tw`absolute bottom-3 left-4 text-white text-lg font-bold`}>
                {plan.name}
              </Text>
            </>
          ) : (
            <View
              style={tw`w-full h-50 rounded-xl border-2 border-white justify-center items-center`}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Assign {title}</Text>
            </View>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const ClientProfile = ({ navigation, route }: any) => {
  const { clientId } = route.params;
  const { clients, workoutPlans, dietPlans, fetchData } = useContext(TrainerContext);

  const clientData = clients.find((client) => client.id === clientId);

  const [showSheet, setShowSheet] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState<any>({});
  const [dietPlan, setDietPlan] = useState<any>({});
  const [sheetPlanType, setSheetPlanType] = useState<string | null>(null);
  const [caloriGoal, setCaloriGoal] = useState();
  // Set workoutPlan and dietPlan based on clientData
  useEffect(() => {
    if (clientData?.workoutPlanId) {
      const foundWorkoutPlan = workoutPlans.find(
        (plan) => plan.workoutPlanId === clientData.workoutPlanId
      );
      setWorkoutPlan(foundWorkoutPlan || {});
    } else {
      setWorkoutPlan({});
    }
    if (clientData?.dietPlanId) {
      const foundDietPlan = dietPlans.find((plan) => plan.dietPlanId === clientData.dietPlanId);
      setDietPlan(foundDietPlan || {});
    } else {
      setDietPlan({});
    }
  }, [clientData, workoutPlans, dietPlans]);

  const openPlanSheet = (planType: string) => {
    setSheetPlanType(planType);
    setShowSheet(true);
  };

  const onSheetAction = (action: string) => {
    if (!sheetPlanType) return;

    const isWorkout = sheetPlanType === 'workout';

    if (action === 'remove') {
      removeClientPlan(clientId, isWorkout ? 'workout' : 'diet')
        .then((res) => {
          setShowSheet(false); // Close sheet first
          setTimeout(() => {
            Alert.alert('Plan Unassigned', res.message);
            fetchData();
          }, 300); // Delay to ensure sheet closes before alert
        })
        .catch((err) => {
          setShowSheet(false);
          setTimeout(() => {
            Alert.alert('Error', err.message);
          }, 300);
        });
    }

    if (action === 'assign') {
      navigation.navigate('Assign Plan', {
        plan: {},
        planType: sheetPlanType,
        clientId,
      });
      setShowSheet(false);
    }

    if (action === 'edit') {
      const planToEdit = isWorkout ? workoutPlan : dietPlan;
      navigation.navigate(isWorkout ? 'Edit Workout Plan' : 'Edit Diet Plan', {
        plan: planToEdit,
        edit: true,
      });
      setShowSheet(false);
    }
  };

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
            <TouchableOpacity>
              <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image source={{ uri: clientData?.profilePicture }} style={tw`w-40 h-40 rounded-3xl`} />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData?.name}</Text>
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData?.trainer}
            </Text>
          </View>
        </LinearGradient>

        <View style={tw`flex-1 p-4 pb-2`}>
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View className={`mt-2 gap-2 rounded-4xl bg-gray-90 p-4`}>
            {[
              ['Phone', clientData?.phone],
              ['Gender', clientData?.gender],
              ['Weight', clientData?.weight],
              ['Height', clientData?.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw` mb pb-1 gap-5`}>
                <View className="flex-1 flex-row">
                  <Text style={textStyle(18, '800', Colors.whiteShade)}>{label}:</Text>
                  <Text style={textStyle(18, '700', Colors.whiteShade)}>{value}</Text>
                </View>
                {label !== 'Height' && <View className="h-px w-full bg-gray-400" />}
              </View>
            ))}
          </View>

          <View className="fleax-1 mt-4 flex-row gap-4 rounded-xl bg-gray-90 p-4">
            <TextInput
              className="mt-2 flex-1 rounded-xl bg-black p-4"
              placeholder="Calori Goal"
              value={caloriGoal}
              placeholderTextColor={Colors.whiteShade}
              onChangeText={(text) => setCaloriGoal(text)}
            />
            <TouchableOpacity
              className="mt-2 rounded-xl bg-red-500 p-4"
              onPress={() => console.log(caloriGoal)}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Set calorie Goal</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('Workout Plan', {
                plan: workoutPlan,
                planType: 'workout',
                clientId,
              })
            }>
            <PlanCard
              title="Workout Plan"
              plan={workoutPlan}
              onOptionsPress={() => openPlanSheet('workout')}
              navigation={navigation}
              clientId={clientId}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              navigation.navigate('Assign Plan', {
                plan: dietPlan,
                planType: 'diet',
                clientId,
              });
              console.log('pressed');
            }}>
            <PlanCard
              title="Diet Plan"
              plan={dietPlan}
              onOptionsPress={() => openPlanSheet('diet')}
              navigation={navigation}
              clientId={clientId}
            />
          </TouchableOpacity>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <WeightLossTracker clientId={clientId} />

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-neutral-900 rounded-xl mt-2`}>
            <AttendanceCalendar />
          </View>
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

export default ClientProfile;
