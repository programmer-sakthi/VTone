import { View, Text, Image, ScrollView, TouchableOpacity, Pressable, Alert, TextInput } from 'react-native';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import textStyle from '~/components/textStyle';
import ProgressChart from '~/components/weightProgressChart';
import Colors from '~/constants/colors';
import AttendanceCalendar from '~/components/AttendanceCalendar';
import tw from 'twrnc';
import { useState, useContext, useEffect } from 'react';
import CustomBottomSheet from '~/screens/admin/components/CustomBottomSheet';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';
import { removeClientPlan } from '~/api/trainer/RemoveClientPlan';
import { handleSetCalorieGoal } from '~/api/trainer/SetCalorieGoal';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '~/firebase/firebaseConfig';
import dayjs from 'dayjs';

const PlanCard = ({
  title,
  plan,
  onOptionsPress,
  navigation,
  clientId,
  workoutPlanIdList,
  selectedDate,
  workoutPlans
}: any) => {
  let displayPlan = plan;
  if (title === "Workout Plan" && Array.isArray(workoutPlanIdList) && selectedDate) {
    const entry = workoutPlanIdList.find((e: any) => e.date === selectedDate);
    if (entry && workoutPlans) {
      const foundPlan = workoutPlans.find((wp: any) => wp.workoutPlanId === entry.workoutPlanId);
      if (foundPlan) {
        displayPlan = foundPlan;
      }
    }
  }
  const hasPlan =
    title === "Workout Plan"
      ? Boolean(displayPlan?.workoutPlanId)
      : Boolean(plan?.workoutPlanName || plan?.dietPlanName);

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
                source={{
                  uri:
                    title === "Workout Plan"
                      ? displayPlan.workoutPlanPicture ||
                        displayPlan.imageUri 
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
                {title === "Workout Plan"
                  ? displayPlan.workoutPlanName || displayPlan.name
                  : plan.name}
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
      const foundDietPlan = dietPlans.find(
        (plan) => plan.dietPlanId === clientData.dietPlanId
      );
      setDietPlan(foundDietPlan || {});
    } else {
      setDietPlan({});
    }
  }, [clientData, workoutPlans, dietPlans]);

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
          Alert.alert("Error", "No date selected for workout plan removal.");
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
            Alert.alert("Plan Unassigned", "Workout plan removed for this date.");
            fetchData();
          }, 300);
        } catch (err: any) {
          setShowSheet(false);
          setTimeout(() => {
            Alert.alert("Error", err.message || "Failed to remove workout plan.");
          }, 300);
        }
      } else {
        // Diet plan: use old logic
        removeClientPlan(clientId, 'diet')
          .then((res) => {
            setShowSheet(false);
            setTimeout(() => {
              Alert.alert("Plan Unassigned", res.message);
              fetchData();
            }, 300);
          })
          .catch((err) => {
            setShowSheet(false);
            setTimeout(() => {
              Alert.alert("Error", err.message);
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
      navigation.navigate(
        isWorkout ? 'Edit Workout Plan' : 'Edit Diet Plan',
        { plan: planToEdit, edit: true }
      );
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
            <Text style={textStyle(12, '400', Colors.whiteShade)}>
              Trainer {clientData?.trainer}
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

          <View className='fleax-1 bg-gray-90 flex-row p-4 gap-4 mt-4 rounded-xl'>
            <TextInput
              className='flex-1 p-4 bg-black rounded-xl mt-2 color-white'
              placeholder='Calorie Goal'
              value={caloriGoal}
              placeholderTextColor={Colors.whiteShade}
              keyboardType="numeric"
              onChangeText={text => setCaloriGoal(text.replace(/[^0-9]/g, ''))}
            />
            <TouchableOpacity
              className='p-4 bg-red-500 rounded-xl mt-2'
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
              workoutPlanIdList={clientData?.workoutPlanIdList ?? []}
              selectedDate={selectedDate}
              workoutPlans={workoutPlans}
            />
          </TouchableOpacity>
        
          <TouchableOpacity
            onPress={() =>{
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
          <View style={tw`bg-neutral-900 rounded-xl p-4 mt-2`}>
            <ProgressChart />
          </View>

          <Text style={[textStyle(16, '600', Colors.whiteShade), tw`mt-4`]}>Attendance</Text>
          <View style={tw`bg-neutral-900 rounded-xl mt-2`}>
            <AttendanceCalendar clientId={clientId}/>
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