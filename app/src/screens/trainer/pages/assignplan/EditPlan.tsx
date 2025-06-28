import { Ionicons } from '@expo/vector-icons';
import { X,Plus,Pencil } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { handleAssignWorkoutPlan } from '~/api/trainer/AssignWorkoutPlanToClient';
import { handleDeleteWorkoutPlan } from '~/api/trainer/DeleteWorkoutPlan';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

interface ExerciseSet {
  reps: string;
  weight: string;
  time: string;
}

interface ExerciseWithSets {
  workoutName: string;
  sets: ExerciseSet[];
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
}

interface Workout {
  workoutName: string;
  workoutPicture: string;
  primaryMuscle: string;
  secondaryMuscle: string;
  exerciseType: 'reps' | 'repsAndWeight' | 'time';
  units: string[];
}

interface RouteParams {
  plan: any;
  clientId: string;
  selectedDate: string;
  existingExercises?: {
    workoutName: string;
    sets: {
      reps: string;
      weight: string;
      time: string;
    }[];
  }[];
  isCurrentPlan: boolean;
}

const EditPlan = ({ navigation, route }: { navigation: any; route: { params: RouteParams } }) => {
  const { plan, clientId, selectedDate, existingExercises = [], isCurrentPlan } = route.params;
  const { workoutData,  fetchData } = useContext(TrainerContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string | null>(null);
  const [caloriesBurned, setCaloriesBurned] = useState<string>('');
  const [exerciseSets, setExerciseSets] = useState<{ [key: string]: ExerciseSet[] }>(() => {
    // Initialize with existing exercises only if this is the currently assigned plan
    const initialSets: { [key: string]: ExerciseSet[] } = {};
    if (isCurrentPlan && existingExercises && plan?.workoutPlanId) {
      existingExercises.forEach((exercise) => {
        initialSets[exercise.workoutName] = exercise.sets.map((set) => ({
          reps: set.reps || '',
          weight: set.weight || '',
          time: set.time || '',
        }));
      });
    }
    return initialSets;
  });
  const [currentSets, setCurrentSets] = useState<ExerciseSet[]>([
    { reps: '', weight: '', time: '' },
  ]);
  const [workoutDetails, setWorkoutDetails] = useState<{
    workoutPicture: string;
    primaryMuscle: string;
    secondaryMuscle: string;
    exerciseType: 'reps' | 'repsAndWeight' | 'time';
  }>({ workoutPicture: '', primaryMuscle: '', secondaryMuscle: '', exerciseType: 'reps' });
  const [searchQuery, setSearchQuery] = useState('');
  const [emergencyExercises, setEmergencyExercises] = useState<string[]>(() => {
    // Initialize emergency exercises only if this is the currently assigned plan
    if (!isCurrentPlan || !existingExercises || !plan?.workoutPlanId) return [];

    return existingExercises
      .filter((ex) => !plan.exercises.some((planEx: any) => planEx.workoutName === ex.workoutName))
      .map((ex) => ex.workoutName);
  });

  useEffect(() => {
    // Validate required data when component mounts
    if (!clientId || !selectedDate) {
      Alert.alert('Error', 'Missing client or date information. Please try again.', [
        {
          text: 'Go Back',
          onPress: () => navigation.goBack(),
        },
      ]);
    }
    console.log('Context values:', {
      clientId,
      selectedDate,
      planId: plan?.workoutPlanId,
      isCurrentPlan,
      existingExercisesCount: existingExercises?.length,
      mappedExercisesCount: Object.keys(exerciseSets).length,
    });
  }, [clientId, selectedDate]);

  // Filter exercises that aren't in the plan
  const filteredExercises = workoutData.filter(
    (workout) =>
      workout.workoutName.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !plan.exercises.some((ex: any) => ex.workoutName === workout.workoutName) &&
      !emergencyExercises.includes(workout.workoutName)
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Workout Plan',
      `Are you sure you want to delete "${plan.workoutPlanName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const res = await handleDeleteWorkoutPlan(plan.workoutPlanId, plan.workoutPlanPicture);
            if (res.success) {
              Alert.alert('Deleted', res.message);
              navigation.goBack();
            } else {
              Alert.alert('Error', res.message);
            }
          },
        },
      ]
    );
  };

  const handleAddSet = () => {
    setCurrentSets([...currentSets, { reps: '', weight: '', time: '' }]);
  };

  const handleRemoveSet = (index: number) => {
    const updatedSets = [...currentSets];
    updatedSets.splice(index, 1);
    setCurrentSets(updatedSets);
  };

  const handleSave = () => {
    if (selectedExercise) {
      const workout = workoutData.find((w) => w.workoutName === selectedExercise);
      const exerciseType = workout?.exerciseType || 'reps';

      // Filter sets based on exercise type
      const filteredSets = currentSets.filter((set) => {
        switch (exerciseType) {
          case 'reps':
            return set.reps && Number(set.reps) > 0;
          case 'repsAndWeight':
            return set.reps && set.weight && Number(set.reps) > 0 && Number(set.weight) > 0;
          case 'time':
            return set.time && Number(set.time) > 0;
          default:
            return set.reps && Number(set.reps) > 0;
        }
      });

      setExerciseSets((prev) => ({
        ...prev,
        [selectedExercise]: filteredSets,
      }));
    }
    setModalVisible(false);
  };

  const handleOpenModal = (exercise: any) => {
    setSelectedExercise(exercise.workoutName);
    // Use existing sets if available, otherwise initialize with empty set
    setCurrentSets(exerciseSets[exercise.workoutName] || [{ reps: '', weight: '', time: '' }]);
    const workout = workoutData.find((w) => w.workoutName === exercise.workoutName);
    if (workout) {
      setWorkoutDetails({
        workoutPicture: workout.workoutPicture,
        primaryMuscle: workout.primaryMuscle,
        secondaryMuscle: workout.secondaryMuscle,
        exerciseType: workout.exerciseType,
      });
    }
    setModalVisible(true);
  };

  const handleAddEmergencyExercise = (workoutName: string) => {
    setEmergencyExercises((prev) => [...prev, workoutName]);
    setExerciseSets((prev) => ({
      ...prev,
      [workoutName]: [],
    }));
  };

  const handleRemoveEmergencyExercise = (workoutName: string) => {
    setEmergencyExercises((prev) => prev.filter((name) => name !== workoutName));
    const { [workoutName]: removed, ...rest } = exerciseSets;
    setExerciseSets(rest);
  };

  const handleAssignPlan = async () => {
    // Check if required data exists
    if (!clientId || !selectedDate || !plan?.workoutPlanId || !caloriesBurned) {
      Alert.alert(
        'Error',
        'Missing required information. Please ensure client, date, and calories are entered.',
        [
          {
            text: 'Go Back',
            onPress: () => navigation.goBack(),
          },
        ]
      );
      return;
    }

    // Validate calories input
    const calories = Number(caloriesBurned);
    if (isNaN(calories) || calories <= 0) {
      Alert.alert('Error', 'Please enter a valid number of calories burned.');
      return;
    }

    // Ensure exercises have valid data
    const allExercises: ExerciseWithSets[] = [
      ...(plan.exercises || []).map((exercise: any) => {
        // Determine exercise type based on the first set's data
        const firstSet = exerciseSets[exercise.workoutName]?.[0];
        let exerciseType: 'reps' | 'repsAndWeight' | 'time' = 'reps';

        if (firstSet) {
          if (firstSet.time && Number(firstSet.time) > 0) {
            exerciseType = 'time';
          } else if (firstSet.weight && Number(firstSet.weight) > 0) {
            exerciseType = 'repsAndWeight';
          }
        }

        console.log('Processing plan exercise:', {
          name: exercise.workoutName,
          originalType: exercise.exerciseType,
          determinedType: exerciseType,
          firstSet,
        });

        return {
          workoutName: exercise.workoutName || '',
          exerciseType,
          sets: (exerciseSets[exercise.workoutName] || []).map((set) => ({
            reps: set.reps || '',
            weight: set.weight || '',
            time: set.time || '',
          })),
        };
      }),
      ...(emergencyExercises || []).map((workoutName) => {
        const workout = workoutData.find((w) => w.workoutName === workoutName);
        const firstSet = exerciseSets[workoutName]?.[0];
        let exerciseType: 'reps' | 'repsAndWeight' | 'time' = 'reps';

        if (firstSet) {
          if (firstSet.time && Number(firstSet.time) > 0) {
            exerciseType = 'time';
          } else if (firstSet.weight && Number(firstSet.weight) > 0) {
            exerciseType = 'repsAndWeight';
          }
        }

        console.log('Processing emergency exercise:', {
          name: workoutName,
          determinedType: exerciseType,
          firstSet,
        });

        return {
          workoutName: workoutName || '',
          exerciseType,
          sets: (exerciseSets[workoutName] || []).map((set) => ({
            reps: set.reps || '',
            weight: set.weight || '',
            time: set.time || '',
          })),
        };
      }),
    ];

    console.log('Prepared exercises:', JSON.stringify(allExercises, null, 2));

    // Check if any exercise has no sets
    const exercisesWithoutSets = allExercises.filter(
      (exercise) => !exercise.sets || exercise.sets.length === 0
    );

    // Check if any sets are missing required fields based on exercise type
    const incompleteSets = allExercises.filter((exercise) => {
      const exerciseType = exercise.exerciseType;
      console.log('Validating exercise:', {
        name: exercise.workoutName,
        type: exerciseType,
        sets: exercise.sets,
      });

      return exercise.sets.some((set) => {
        let isValid = false;
        switch (exerciseType) {
          case 'reps':
            isValid = !!set.reps && Number(set.reps) > 0;
            break;
          case 'repsAndWeight':
            isValid = !!set.reps && !!set.weight && Number(set.reps) > 0 && Number(set.weight) > 0;
            break;
          case 'time':
            isValid = !!set.time && Number(set.time) > 0;
            console.log('Time validation:', {
              time: set.time,
              isValid,
              parsedTime: Number(set.time),
            });
            break;
          default:
            isValid = !!set.reps && Number(set.reps) > 0;
        }

        if (!isValid) {
          console.log('Invalid set:', {
            exerciseType,
            set,
            isValid,
          });
        }
        return !isValid;
      });
    });

    if (exercisesWithoutSets.length > 0) {
      Alert.alert(
        'Missing Sets',
        `Please add at least one set for:\n${exercisesWithoutSets
          .map((ex) => `• ${ex.workoutName}`)
          .join('\n')}`
      );
      return;
    }

    if (incompleteSets.length > 0) {
      Alert.alert(
        'Incomplete Sets',
        `Please complete all required fields for:\n${incompleteSets
          .map((ex) => `• ${ex.workoutName}`)
          .join('\n')}`
      );
      return;
    }

    try {
      setIsAssigning(true);
      const result = await handleAssignWorkoutPlan(
        clientId,
        selectedDate,
        plan.workoutPlanId,
        allExercises,
        calories
      );

      if (result.success) {
        await fetchData(); // Refresh the data
        Alert.alert('Success', 'Workout plan assigned successfully');
        await fetchData();
        navigation.goBack();
      } else {
        throw new Error(result.message || 'Failed to assign workout plan');
      }
    } catch (error) {
      console.error('Error details:', error);
      Alert.alert(
        'Error',
        'Failed to assign workout plan. Please check all exercise information is complete.'
      );
    } finally {
      setIsAssigning(false);
    }
  };

  const handleDeleteSet = (exerciseName: string, setIndex: number) => {
    setExerciseSets((prev) => ({
      ...prev,
      [exerciseName]: prev[exerciseName].filter((_, i) => i !== setIndex),
    }));
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      <View className="flex-1 bg-black">
        <View className="h-4 rounded-b-3xl bg-header_bg" />

        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          className="px-4 pt-4"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="relative mb-6 h-60 w-full items-center">
            <Image
              source={{ uri: plan.workoutPlanPicture }}
              className="mb-4 h-full w-full rounded-2xl"
              resizeMode="cover"
            />
            <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.8)']}
                          start={{ x: 0.5, y: 0.5 }}
                          end={{ x: 0.5, y: 0.99 }}
                          className="absolute bottom-0 left-0 right-0 h-full "
                        />
            <Text className="text-2xl absolute m-2 bottom-0 left-0 font-bold text-white">{plan.workoutPlanName}</Text>
            {/* <Text className="mt-1 text-base text-gray-400">{plan.workoutPlanTime}</Text> */}
          </View>

          <View className="mb-6 rounded-2xl bg-gray-90 p-4">
            <Text className="mb-2 text-lg font-semibold text-white">Calories Burned</Text>
            <TextInput
              placeholder="Enter calories burned"
              placeholderTextColor="#71717A"
              value={caloriesBurned}
              onChangeText={setCaloriesBurned}
              className="rounded-lg bg-black px-4 py-3 text-white"
              keyboardType="numeric"
            />
          </View>

          <Text className="mb-4 text-xl font-semibold text-white">Plan Exercises</Text>

          {plan.exercises.map((exercise: any, index: number) => {
            const workout = workoutData.find((w) => w.workoutName === exercise.workoutName);
            const exerciseSetsArray = exerciseSets[exercise.workoutName] || [];
            const exerciseType = workout?.exerciseType || 'reps';

            return (
              <View key={index} className="mb-6 rounded-2xl bg-gray-90 p-4">
                <View className='flex flex-row justify-between mb-2'>
                  <Text className="text-2xl font-bold mb-2 ml-2 text-white">{exercise.workoutName}</Text>
                  <TouchableOpacity
                        onPress={() => handleOpenModal(exercise)}
                        className="rounded-lg  p-2">
                        <Text className="font-semibold text-center text-white">
                          {exerciseSetsArray.length ? <Pencil color={"#ffffff"} size={"20"}/> : <Plus color={"#ffffff"} size={"20"}/>}
                        </Text>
                      </TouchableOpacity>
                </View>
                <View className="flex-row gap-4">
                  <Image
                    source={{ uri: workout?.workoutPicture }}
                    className="h-32 w-32 rounded-lg"
                  />
                  
                  <View className="flex-1 items-center gap-3 ">
                    {/* <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        
                         <Text className="text-sm text-gray-400">Type: {exerciseType}</Text> 
                        {workout?.primaryMuscle && (
                          <Text className="text-sm text-gray-400">
                            {workout.primaryMuscle}
                            {workout.secondaryMuscle ? `, ${workout.secondaryMuscle}` : ''}
                          </Text>
                        )}
                      </View>
                      
                    </View> */}

                    {exerciseSetsArray.length > 0 && (
                      <View className="">
                        {exerciseSetsArray.map((set, setIndex) => (
                          <View
                            key={setIndex}
                            className="mb-2 w-full gap-1 flex-row items-center justify-between">
                            <View className="flex-1 flex-row items-center gap-2">
                              {/* <Text className="text-gray-400">{setIndex + 1}</Text> */}
                              {exerciseType === 'repsAndWeight' && (
                                <>
                                  <Text className="rounded-lg min-w-20 text-center bg-[#111214] px-2 py-1 text-lg font-base text-white">{set.weight} kg</Text>
                                  
                                </>
                              )}
                              <Text className=" rounded-lg min-w-20 text-center bg-[#111214] px-2 py-1 text-lg font-base text-white">
                                {exerciseType === 'time'
                                  ? `${set.time} minutes`
                                  : `${set.reps} reps`}
                              </Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => handleDeleteSet(exercise.workoutName, setIndex)}
                              className="p-2 bg-[#FD5555] rounded-lg">
                              <X color="#ffffff"  size={16} />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                    
                    
                  </View>
                </View>
              </View>
            );
          })}

          <View className="mt-6">
            <Text className="mb-4 text-xl font-semibold text-white">Add exercises</Text>

            {emergencyExercises.length > 0 && (
              <View className="mb-6">
                {emergencyExercises.map((workoutName) => {
                  const workout = workoutData.find((w) => w.workoutName === workoutName);
                  const exerciseSetsArray = exerciseSets[workoutName] || [];

                  return (
                    <View key={workoutName} className="mb-6 rounded-2xl bg-gray-90 p-4">
                      <View className="flex-row gap-4">
                        <Image
                          source={{ uri: workout?.workoutPicture }}
                          className="h-20 w-20 rounded-lg"
                        />
                        <View className="flex-1">
                          <View className="flex-row items-center justify-between">
                            <View className="flex-1">
                              <Text className="text-lg font-bold text-white">{workoutName}</Text>
                              {workout?.primaryMuscle && (
                                <Text className="text-sm text-gray-400">
                                  {workout.primaryMuscle}
                                  {workout.secondaryMuscle ? `, ${workout.secondaryMuscle}` : ''}
                                </Text>
                              )}
                            </View>
                            <View className="flex-row gap-2">
                              <TouchableOpacity
                                onPress={() => handleOpenModal({ workoutName })}
                                className="rounded-lg bg-gray-500 px-4 py-2">
                                <Text className="font-semibold text-white">
                                  {exerciseSetsArray.length ? 'Edit Sets' : 'Add Sets'}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => handleRemoveEmergencyExercise(workoutName)}
                                className="rounded-lg bg-[#FD5555] p-2">
                                <X color="#ffffff"  size={16} />
                              </TouchableOpacity>
                            </View>
                          </View>

                          {exerciseSetsArray.length > 0 && (
                            <View className="mt-4">
                              {exerciseSetsArray.map((set, setIndex) => (
                                <View
                                  key={setIndex}
                                  className="mb-2 flex-row items-center justify-between">
                                  <View className="flex-row items-center gap-2">
                                    {/* <Text className="text-gray-400">Set {setIndex + 1}</Text> */}
                                    {workout?.exerciseType === 'repsAndWeight' && (
                                      <>
                                        <Text className="rounded-lg min-w-24 text-center bg-[#111214] px-4 py-1 text-lg font-base text-white">{set.weight} kg</Text>
                                        
                                      </>
                                    )}
                                    <Text className="rounded-lg min-w-24 text-center bg-[#111214] px-4 py-1 text-lg font-base text-white">
                                      {workout?.exerciseType === 'time'
                                        ? `${set.time} minutes`
                                        : `${set.reps} reps`}
                                    </Text>
                                  </View>
                                  <TouchableOpacity
                                    onPress={() => handleDeleteSet(workoutName, setIndex)}
                                    className="p-2 bg-[#FD5555] rounded-lg">
                                    <X color="#ffffff" size={16} />
                                  </TouchableOpacity>
                                </View>
                              ))}
                            </View>
                          )} 
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            
            <View className="mb-4 flex-row items-center rounded-2xl bg-[#393C43] px-4 py-1">
              <TextInput
                placeholder="Search Exercises"
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="flex-1 text-xl font-semibold text-white"
              />
              <Ionicons name="search" size={24} color="white" />
            </View>

            {searchQuery && (
              <View className="mb-6">
                <Text className="mb-2 text-base font-semibold text-gray-400">
                  Available Exercises:
                </Text>
                {filteredExercises.map((workout) => (
                  <View key={workout.workoutName} className="mb-4 rounded-2xl bg-gray-90 p-4">
                    <View className="flex-row gap-4">
                      <Image
                        source={{ uri: workout.workoutPicture }}
                        className="h-20 w-20 rounded-lg"
                      />
                      <View className="flex-1">
                        <View className="flex-row items-center justify-between">
                          <View className="flex-1">
                            <Text className="text-lg font-bold text-white">
                              {workout.workoutName}
                            </Text>
                            <Text className="text-sm text-gray-400">
                              {workout.primaryMuscle}
                              {workout.secondaryMuscle ? `, ${workout.secondaryMuscle}` : ''}
                            </Text>
                          </View>
                          <TouchableOpacity
                            onPress={() => handleAddEmergencyExercise(workout.workoutName)}
                            className="rounded-lg bg-green-500 px-4 py-2">
                            <Text className="font-semibold text-white">Add</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={handleAssignPlan}
            disabled={isAssigning}
            className={`mt-6 h-14 items-center justify-center rounded-xl ${isAssigning ? 'bg-gray-500' : 'bg-[#FD5555]'}`}>
            <Text className="text-xl font-bold text-white">
              {isAssigning ? 'Assigning Plan...' : 'Assign Plan'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        <Modal visible={modalVisible} animationType="slide" transparent={true}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1">
            <View className="flex-1 justify-center rounded-3xl bg-black/90 p-4">
              <View className="rounded-3xl bg-gray-90 p-4">
                <View className="mb-4 flex-row items-center gap-4 space-x-4">
                  <Image
                    source={{ uri: workoutDetails.workoutPicture }}
                    className="h-36 w-36 rounded-xl"
                  />
                  <View className="flex-1">
                    <Text className="mb-2 text-xl font-semibold text-white">
                      {selectedExercise}
                    </Text>
                    <Text className="mb-4 text-sm text-gray-400">
                      Type: {workoutDetails.exerciseType || 'reps'}
                    </Text>

                    {currentSets.map((set, index) => (
                      <View key={index} className="mb-2 flex-row gap-2">
                        <Text className="mt-3 text-white">{index + 1}</Text>
                        {workoutDetails.exerciseType === 'repsAndWeight' && (
                          <TextInput
                            placeholder="0 Kg"
                            placeholderTextColor="#71717A"
                            value={set.weight}
                            onChangeText={(text) =>
                              setCurrentSets((prev) =>
                                prev.map((s, i) => (i === index ? { ...s, weight: text } : s))
                              )
                            }
                            className="flex-1 rounded-lg bg-black py-3 text-center font-semibold text-white"
                            keyboardType="numeric"
                          />
                        )}
                        {workoutDetails.exerciseType === 'time' ? (
                          <TextInput
                            placeholder="0 minutes"
                            placeholderTextColor="#71717A"
                            value={set.time}
                            onChangeText={(text) =>
                              setCurrentSets((prev) =>
                                prev.map((s, i) => (i === index ? { ...s, time: text } : s))
                              )
                            }
                            className="flex-1 rounded-lg bg-black py-3 text-center font-semibold text-white"
                            keyboardType="numeric"
                          />
                        ) : (
                          <TextInput
                            placeholder="0 reps"
                            placeholderTextColor="#71717A"
                            value={set.reps}
                            onChangeText={(text) =>
                              setCurrentSets((prev) =>
                                prev.map((s, i) => (i === index ? { ...s, reps: text } : s))
                              )
                            }
                            className="flex-1 rounded-lg bg-black py-3 text-center font-semibold text-white"
                            keyboardType="numeric"
                          />
                        )}
                        <TouchableOpacity
                          className="rounded-2xl bg-black/40 p-2"
                          onPress={() => handleRemoveSet(index)}>
                          <X color={'#ffffff'} size={20} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>

                <TouchableOpacity onPress={handleAddSet}>
                  <Text className="mb-4 mt-2 text-center text-red-500">ADD SET</Text>
                </TouchableOpacity>

                <TouchableOpacity className="mt-6 rounded-xl bg-red-500 py-3" onPress={handleSave}>
                  <Text className="text-center font-semibold text-white">Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

export default EditPlan;
