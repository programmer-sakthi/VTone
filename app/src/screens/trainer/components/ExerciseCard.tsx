import { X } from 'lucide-react-native';
import { useContext, useEffect, useState } from 'react';
import { Image, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { TrainerContext } from '~/navigation/trainer/TrainerStack'; // Import TrainerContext

// Define the Exercise and Set interfaces
interface Set {
  weight: string;
  reps: string;
}

interface Exercise {
  workoutName: string;
  sets: Set[];
}

type ExerciseCardProps = {
  exercise: Exercise;
  selected: boolean;
  onToggleSelect: (selected: boolean, exercise: Exercise) => void;
  onChange: (exercise: Exercise) => void;
};

export default function ExerciseCard({
  exercise,
  selected,
  onToggleSelect,
  onChange,
}: ExerciseCardProps) {
  const { workoutData } = useContext(TrainerContext); // Fetch workout data from TrainerContext
  const [isModalVisible, setModalVisible] = useState(false);
  const [sets, setSets] = useState<Set[]>(exercise.sets || [{ weight: '', reps: '' }]);
  const [workoutDetails, setWorkoutDetails] = useState<{
    workoutPicture: string;
    primaryMuscle: string;
    secondaryMuscle: string;
  }>({ workoutPicture: '', primaryMuscle: '', secondaryMuscle: '' });

  useEffect(() => {
    // Fetch workout details from TrainerContext based on workoutName
    const workout = workoutData.find(
      (w: { workoutName: string }) => w.workoutName === exercise.workoutName
    );
    if (workout) {
      setWorkoutDetails({
        workoutPicture: workout.workoutPicture,
        primaryMuscle: workout.primaryMuscle,
        secondaryMuscle: workout.secondaryMuscle,
      });
    }
  }, [exercise.workoutName, workoutData]);

  const handleToggle = () => {
    onToggleSelect(!selected, exercise);
    if (!selected) {
      setModalVisible(true); // Open modal only when the exercise is selected
    } else {
      setModalVisible(false); // Close modal if the exercise is deselected
    }
  };

  const handleAddSet = () => setSets([...sets, { weight: '', reps: '' }]);

  const handleSave = () => {
    const updatedExercise: Exercise = {
      ...exercise,
      sets: sets,
    };
    onChange(updatedExercise); // Notify parent component of changes
    setModalVisible(false);
  };

  const removeSet = (index: number) => {
    const updatedSets = [...sets];
    updatedSets.splice(index, 1);
    setSets(updatedSets);
  };

  return (
    <>
      <TouchableOpacity
        className="mt-4 flex-row items-center gap-4 space-x-4 rounded-2xl bg-gray-90 p-3"
        onPress={() => selected && setModalVisible(true)} // Open modal only for selected exercises
      >
        <TouchableOpacity
          className={`h-5 w-5 items-center justify-center rounded-md border-2 ${
            selected ? 'border-red-500' : 'border-gray-600'
          }`}
          onPress={handleToggle}
          activeOpacity={0.7}>
          {selected && <View className="h-2.5 w-2.5 rounded-sm bg-red-500" />}
        </TouchableOpacity>
        <Image source={{ uri: workoutDetails.workoutPicture }} className="h-20 w-20 rounded-lg" />

        <View className="flex-1">
          <Text className="text-xl font-bold text-white">{exercise.workoutName}</Text>
          <Text className="text-sm text-gray-400">
            {workoutDetails.primaryMuscle}
            {workoutDetails.secondaryMuscle ? `, ${workoutDetails.secondaryMuscle}` : ''}
          </Text>
        </View>
      </TouchableOpacity>

      {selected && (
        <Modal visible={isModalVisible} animationType="slide" transparent={true}>
          <View className="flex-1 justify-center rounded-3xl bg-black/90 p-4">
            <View className="rounded-3xl bg-gray-90 p-4">
              <View className="mb-4 flex-row items-center gap-4 space-x-4">
                <Image
                  source={{ uri: workoutDetails.workoutPicture }}
                  className="h-36 w-36 rounded-xl"
                />
                <View className="flex-1">
                  <Text className="mb-2 text-xl font-semibold text-white">
                    {exercise.workoutName}
                  </Text>

                  {sets.map((set, index) => (
                    <View key={index} className="mb-2 flex-row gap-2">
                      <Text className="mt-3 text-white">{index + 1}</Text>
                      <TextInput
                        placeholder="0 Kg"
                        placeholderTextColor="#71717A"
                        value={set.weight}
                        onChangeText={(text) =>
                          setSets((prev) =>
                            prev.map((s, i) => (i === index ? { ...s, weight: text } : s))
                          )
                        }
                        className="flex-1 rounded-lg bg-black py-3 text-center font-semibold text-white"
                      />
                      <TextInput
                        placeholder="0 reps"
                        placeholderTextColor="#71717A"
                        value={set.reps}
                        onChangeText={(text) =>
                          setSets((prev) =>
                            prev.map((s, i) => (i === index ? { ...s, reps: text } : s))
                          )
                        }
                        className="flex-1 rounded-lg bg-black py-3 text-center font-semibold text-white"
                      />
                      <TouchableOpacity
                        className="rounded-2xl bg-black/40 p-2"
                        onPress={() => removeSet(index)}>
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
        </Modal>
      )}
    </>
  );
}
