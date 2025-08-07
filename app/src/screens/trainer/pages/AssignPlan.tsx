import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useContext, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { handleAssignWorkoutPlan } from '~/api/trainer/AssignWorkoutPlanToClient';
import { db } from '~/firebase/firebaseConfig';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

interface Workout {
  workoutId: string;
  workoutName: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  workouts: Workout[];
}

const AssignPlan = ({ navigation, route }: any) => {
  const { clientId, planType, initialPlan } = route.params;
  const { workoutPlans, dietPlans, fetchData } = useContext(TrainerContext);
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [assigning, setAssigning] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [workoutUnits, setWorkoutUnits] = useState<{ [key: string]: { [key: string]: number } }>(
    {}
  );
  const [workoutDetails, setWorkoutDetails] = useState<{ [key: string]: Workout }>({});

  const plansToRender = planType === 'workout' ? workoutPlans : dietPlans;

  useEffect(() => {
    if (selectedPlan) {
      // Fetch workout details for each workout in the plan
      const fetchWorkoutDetails = async () => {
        const details: { [key: string]: Workout } = {};
        for (const workout of selectedPlan.workouts) {
          const workoutRef = doc(db, 'Workouts', workout.workoutId);
          const workoutDoc = await getDoc(workoutRef);
          if (workoutDoc.exists()) {
            details[workout.workoutId] = workoutDoc.data() as Workout;
          }
        }
        setWorkoutDetails(details);
      };
      fetchWorkoutDetails();
    }
  }, [selectedPlan]);

  const handleWorkoutUnitChange = (workoutId: string, unit: string, value: string) => {
    setWorkoutUnits((prev) => ({
      ...prev,
      [workoutId]: {
        ...prev[workoutId],
        [unit]: parseFloat(value) || 0,
      },
    }));
  };

  // Handler for assigning plan
  const handleAssign = async () => {
    if (!selectedPlan) {
      Alert.alert('Error', 'Please select a plan');
      return;
    }

    setAssigning(true);
    try {
      if (planType === 'workout') {
        const result = await handleAssignWorkoutPlan({
          clientId,
          workoutPlanId: selectedPlan.id,
          startDate,
          endDate,
          workouts: selectedPlan.workouts.map((workout: Workout) => ({
            workoutId: workout.workoutId,
            units: workoutUnits[workout.workoutId] || {},
          })),
        });
        if (result.success) {
          await fetchData();
          Alert.alert('Success', result.message, [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]);
        } else {
          Alert.alert('Error', result.message);
        }
      } else {
        // Handle diet plan assignment
        const userRef = doc(db, 'Clients', clientId);
        await updateDoc(userRef, { dietPlanId: selectedPlan.dietPlanId });
        await fetchData();
        Alert.alert('Success', 'Diet plan assigned successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setAssigning(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <LinearGradient colors={['#1a1a1a', '#000000']} className="flex-1 px-2 pt-12">
        {/* <Text className="mb-6 text-center text-2xl font-bold text-white">
          Assign {planType === 'workout' ? 'Workout' : 'Diet'} Plan
        </Text> */}

        <ScrollView className="flex-1">
          {plansToRender.map((item: any) => {
            const isSelected =
              planType === 'workout'
                ? selectedPlan?.id === item.id
                : selectedPlan?.dietPlanId === item.dietPlanId;
            const imageUri =
              planType === 'workout' ? item.workoutPlanPicture : item.dietPlanPicture;

            return (
              <Pressable
                key={planType === 'workout' ? item.id : item.dietPlanId}
                className="relative mt-6 px-6"
                onPress={() => setSelectedPlan(item)}>
                <Image
                  source={{ uri: imageUri }}
                  className="h-60 w-full rounded-3xl"
                  resizeMode="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.8)']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                  className="absolute bottom-0 left-0 right-0 h-1/4 rounded-b-3xl"
                />
                <Text className="absolute bottom-4 left-10 text-3xl font-bold text-white">
                  {item.name}
                </Text>
                {isSelected && (
                  <View className="absolute right-8 top-4  rounded-full bg-[#3688F7] px-3 py-1">
                    <Text className="font-medium text-white">Selected</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {planType === 'workout' && (
          <>
            <View style={styles.section}>
              <Text style={styles.label}>Start Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={startDate}
                onChangeText={setStartDate}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>End Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={endDate}
                onChangeText={setEndDate}
              />
            </View>

            {selectedPlan && (
              <View style={styles.section}>
                <Text style={styles.label}>Workout Units</Text>
                {selectedPlan.workouts.map((workout: Workout) => {
                  const workoutDetail = workoutDetails[workout.workoutId];
                  let units: string[] = [];

                  // Set units based on exercise type
                  switch (workoutDetail?.exerciseType) {
                    case 'reps':
                      units = ['reps'];
                      break;
                    case 'repsAndWeight':
                      units = ['reps', 'weight'];
                      break;
                    case 'time':
                      units = ['time'];
                      break;
                    default:
                      units = ['reps']; // Fallback to reps if type not defined
                  }

                  return (
                    <View key={workout.workoutId} style={styles.workoutContainer}>
                      <Text style={styles.workoutName}>{workout.workoutName}</Text>
                      <Text style={styles.exerciseType}>
                        Type: {workoutDetail?.exerciseType || 'reps'}
                      </Text>
                      {units.map((unit: string) => (
                        <View key={unit} style={styles.unitContainer}>
                          <Text style={styles.unitLabel}>
                            {unit === 'time'
                              ? 'Time (minutes)'
                              : unit === 'weight'
                                ? 'Weight (kg)'
                                : 'Reps'}
                          </Text>
                          <TextInput
                            style={styles.unitInput}
                            placeholder={`Enter ${unit === 'time' ? 'time in minutes' : unit === 'weight' ? 'weight in kg' : 'reps'}`}
                            keyboardType="numeric"
                            value={workoutUnits[workout.workoutId]?.[unit]?.toString() || ''}
                            onChangeText={(value) =>
                              handleWorkoutUnitChange(workout.workoutId, unit, value)
                            }
                          />
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}

        <Pressable
          className={`mb-8 mt-4 rounded-3xl py-4 ${assigning ? 'bg-gray-500' : 'bg-red-600'}`}
          onPress={handleAssign}
          disabled={assigning}>
          <Text className="text-center text-lg font-semibold text-white">
            {assigning ? 'Assigning...' : 'Assign Plan'}
          </Text>
        </Pressable>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
    fontWeight: '500',
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },
  workoutContainer: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#1a1a1a',
    borderRadius: 5,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#fff',
  },
  unitContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  unitLabel: {
    width: 80,
    fontSize: 14,
    color: '#fff',
  },
  unitInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 5,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  exerciseType: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
});

export default AssignPlan;
