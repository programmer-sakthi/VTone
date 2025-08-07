import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import dayjs from 'dayjs';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { handleSetCalorieGoal } from '~/api/trainer/SetCalorieGoal';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import textStyle from '~/components/textStyle';
import Colors from '~/constants/colors';
import { db } from '~/firebase/firebaseConfig';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import CustomBottomSheet from '~/screens/admin/components/CustomBottomSheet';
import WeightLossTracker from '~/screens/client/components/Progress/WeightLossTrackerWithDetails';

const PlanCard = ({
  title,
  plan,
  onOptionsPress,
  navigation,
  clientId,
  selectedDate,
  workoutPlans,
  isFocused,
}: any) => {
  const [assignedWorkout, setAssignedWorkout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignedWorkout = async () => {
      if (title !== 'Workout Plan') {
        setLoading(false);
        return;
      }

      try {
        const dateStr = selectedDate;
        const assignedWorkoutRef = doc(db, 'Clients', clientId, 'AssignedWorkouts', dateStr);
        const assignedWorkoutDoc = await getDoc(assignedWorkoutRef);

        if (assignedWorkoutDoc.exists()) {
          setAssignedWorkout(assignedWorkoutDoc.data());
        } else {
          setAssignedWorkout(null);
        }
      } catch (error) {
        console.error('Error fetching assigned workout:', error);
        setAssignedWorkout(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedWorkout();
  }, [clientId, selectedDate, title, isFocused]);

  const workout = assignedWorkout?.workoutPlanId
    ? workoutPlans.find((plan: any) => plan.workoutPlanId === assignedWorkout.workoutPlanId)
    : null;

  const hasPlan =
    title === 'Workout Plan'
      ? Boolean(workout?.workoutPlanId)
      : Boolean(plan?.workoutPlanName || plan?.dietPlanName);

  const handleCardPress = () => {
    if (title === 'Workout Plan') {
      navigation.navigate('Workout Plan', {
        clientId,
      });
    } else {
      navigation.navigate('Assign Plan', {
        plan: plan,
        planType: 'diet',
        clientId,
      });
    }
  };

  return (
    <View style={tw`mt-4`}>
      <Text style={textStyle(16, '600', Colors.whiteShade)}>{title}</Text>
      <View style={tw`mt-2 relative`}>
        {loading && (
          <View
            style={[
              tw`absolute inset-0 justify-center items-center z-20`,
              { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 16 },
            ]}>
            <ActivityIndicator size="large" color={Colors.whiteShade} />
          </View>
        )}
        {hasPlan && (
          <Pressable style={tw`absolute top-2 right-2 z-10`} onPress={onOptionsPress}>
            <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
          </Pressable>
        )}
        <Pressable onPress={handleCardPress}>
          {hasPlan ? (
            <>
              <Image
                source={{
                  uri:
                    title === 'Workout Plan'
                      ? workout?.workoutPlanPicture || workout?.imageUri
                      : plan.imageUri || plan.workoutPlanPicture || plan.dietPlanPicture,
                }}
                style={tw`w-full h-50 rounded-xl`}
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={tw`absolute bottom-0 left-0 right-0 h-[30%] rounded-b-xl`}
              />
              <Text style={tw`absolute bottom-3 left-4 text-white text-lg font-bold`}>
                {title === 'Workout Plan' ? workout?.workoutPlanName || workout?.name : plan.name}
              </Text>
            </>
          ) : (
            <View
              style={[
                tw`w-full h-50 rounded-xl border-2 border-white justify-center items-center`,
                { backgroundColor: '#111214' },
              ]}>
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

  const isFocused = useIsFocused();

  const clientData = clients.find((client) => client.id === clientId);

  const [showSheet, setShowSheet] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState<any>({});
  const [dietPlan, setDietPlan] = useState<any>({});
  const [sheetPlanType, setSheetPlanType] = useState<string | null>(null);
  const [caloriGoal, setCaloriGoal] = useState<string>(
    clientData?.dailyCalories ? String(clientData?.dailyCalories) : ''
  );

  const initialSelectedDate = route.params?.selectedDate || dayjs().format('YYYY-MM-DD');
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);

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

  // Fetch latest data when screen is focused
  useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [isFocused]);

  const openPlanSheet = (planType: string) => {
    setSheetPlanType(planType);
    setShowSheet(true);
  };

  const onSheetAction = async (action: string) => {
    if (!sheetPlanType) return;

    const isWorkout = sheetPlanType === 'workout';

    if (action === 'remove') {
      if (isWorkout) {
        // Remove the entry for the selectedDate from workoutPlanIdList
        if (!selectedDate) {
          Alert.alert('Error', 'No date selected for workout plan removal.');
          setShowSheet(false);
          return;
        }
        try {
          const newList = (clientData?.workoutPlanIdList ?? []).filter(
            (entry: any) => entry.date !== selectedDate
          );
          const userRef = doc(db, 'Clients', clientId);
          await updateDoc(userRef, { workoutPlanIdList: newList });
          setShowSheet(false);
          setTimeout(() => {
            Alert.alert('Plan Unassigned', 'Workout plan removed for this date.');
            fetchData();
          }, 300);
        } catch (err: any) {
          setShowSheet(false);
          setTimeout(() => {
            Alert.alert('Error', err.message || 'Failed to remove workout plan.');
          }, 300);
        }
      } else {
        // Diet plan: use old logic
        removeClientPlan(clientId, 'diet')
          .then((res) => {
            setShowSheet(false);
            setTimeout(() => {
              Alert.alert('Plan Unassigned', res.message);
              fetchData();
            }, 300);
          })
          .catch((err) => {
            setShowSheet(false);
            setTimeout(() => {
              Alert.alert('Error', err.message);
            }, 300);
          });
      }
    }

    if (action === 'assign') {
      if (isWorkout) {
        navigation.navigate('Assign Plan', {
          plan: {},
          planType: 'workout',
          clientId,
          selectedDate,
        });
      } else {
        navigation.navigate('Assign Plan', {
          plan: {},
          planType: 'diet',
          clientId,
        });
      }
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
            {/* <TouchableOpacity>
              <Ionicons name="ellipsis-vertical" size={24} color={Colors.whiteShade} />
            </TouchableOpacity>  vertical three dots*/}
          </View>
          <View style={tw`items-center mt-4 gap-2`}>
            <Image source={{ uri: clientData?.profilePicture }} style={tw`w-40 h-40 rounded-3xl`} />
            <Text style={textStyle(16, '600', Colors.whiteShade)}>{clientData?.name}</Text>
          </View>
        </LinearGradient>

        <View style={tw`flex-1 p-4 pb-2`}>
          <Text style={textStyle(16, '600', Colors.whiteShade)}>Personal Metrics</Text>
          <View className={`mt-2 gap-2 rounded-4xl bg-gray-90 p-4`}>
            {[['Client', "Personal Training"],
              ['Phone', clientData?.phone],
              ['Gender', clientData?.gender],
              ['Weight', clientData?.weight],
              ['Height', clientData?.height],
            ].map(([label, value], index) => (
              <View key={index} style={tw` mb  gap-4`}>
                <View className="flex-1 flex-row align-baseline">
                  <Text style={textStyle(16, '600', Colors.whiteShade)}>{label}:</Text>
                  <Text style={textStyle(16, '400', '#F5F5F5')} className="ml-4 ">
                    {value}
                  </Text>
                </View>
                {label !== 'Height' && (
                  <View
                    className="h-px w-full font-thin "
                    style={{ backgroundColor: '#FFFFFF14' }}
                  />
                )}
                {/* border-bottom: 1px solid #FFFFFF14 */}
              </View>
            ))}
          </View>

          <View className="fleax-1 mt-4 flex-row gap-4 rounded-xl bg-gray-90 p-4">
            <TextInput
              className="mt-2 flex-1 rounded-xl bg-black p-4 color-white"
              placeholder="Calorie Goal"
              value={caloriGoal}
              placeholderTextColor={Colors.whiteShade}
              keyboardType="numeric"
              onChangeText={(text) => setCaloriGoal(text.replace(/[^0-9]/g, ''))}
            />
            <TouchableOpacity
              className="mt-2 rounded-xl bg-[#FD5555] p-4"
              onPress={async () => {
                if (!caloriGoal) {
                  Alert.alert('Error', 'Please enter a calorie goal');
                  return;
                }
                try {
                  await handleSetCalorieGoal(clientId, Number(caloriGoal));
                  Alert.alert('Success', 'Calorie goal updated!');
                  fetchData();
                } catch (err: any) {
                  Alert.alert('Error', err.message || 'Failed to update calorie goal');
                }
              }}>
              <Text style={textStyle(16, '600', Colors.whiteShade)}>Set Calorie Goal</Text>
            </TouchableOpacity>
          </View>
          <PlanCard
            title="Workout Plan"
            plan={workoutPlan}
            onOptionsPress={() => openPlanSheet('workout')}
            navigation={navigation}
            clientId={clientId}
            selectedDate={selectedDate}
            workoutPlans={workoutPlans}
            isFocused={isFocused}
          />

          <PlanCard
            title="Diet Plan"
            plan={dietPlan}
            onOptionsPress={() => openPlanSheet('diet')}
            navigation={navigation}
            clientId={clientId}
            isFocused={isFocused}
          />

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Progress</Text>
          <WeightLossTracker clientId={clientId} />

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-transparent rounded-xl mt-2 mb-4`}>
            <AttendanceCalendar clientId={clientId} />
          </View>
        </View>
      </ScrollView>

      <CustomBottomSheet isVisible={showSheet} onClose={() => setShowSheet(false)}>
        <TouchableOpacity style={tw`p-4`} onPress={() => onSheetAction('remove')}>
          <Text style={tw`text-white text-lg`}>Remove Plan</Text>
        </TouchableOpacity>
      </CustomBottomSheet>
    </View>
  );
};

export default ClientProfile;
