import { useState } from 'react';
import {
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { ChevronRight, UploadCloud, X } from 'lucide-react-native';
import { Exercise, Set } from '~/types/Exercise';


type ExerciseCardProps = {
  exercise: Exercise;
  selected: boolean;
  onToggleSelect: (selected: boolean, exercise: Exercise) => void;
  onChange: (exercise: Exercise) => void;
};

export default function ExerciseCard({ exercise, selected, onToggleSelect , onChange}: ExerciseCardProps) {
  const [isModalVisible, setModalVisible] = useState(false);
  const [sets, setSets] = useState<Set[]>(exercise.sets || [{ weight: '', reps: '' }]);
  const [video, setVideo] = useState<string | null>(null);

  const handleToggle = () => onToggleSelect(!selected, exercise);
  const handleAddSet = () => setSets([...sets, { weight: '', reps: '' }]);

  const handleVideoPick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['video/*', 'image/*', 'application/pdf'],
    });
    if (result.assets && result.assets[0]) {
      setVideo(result.assets[0].name);
    }
  };

  const handleSave = () => {
    const updatedExercise: Exercise = {
      ...exercise,
      sets: sets,
      video: video,
    };
    onChange(updatedExercise);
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
        className="flex-row items-center space-x-4 rounded-2xl bg-gray-90 p-3 gap-4 mt-4"
        onPress={() => setModalVisible(true)}
      >
        <TouchableOpacity
          className={`w-5 h-5 border-2 rounded-md justify-center items-center ${
            selected ? 'border-red-500' : 'border-gray-600'
          }`}
          onPress={handleToggle}
          activeOpacity={0.7}
        >
          {selected && <View className="w-2.5 h-2.5 bg-red-500 rounded-sm" />}
        </TouchableOpacity>

        <Image source={{ uri: exercise.img }} className="w-20 h-20 rounded-lg" />

        <View className="flex-1">
          <Text className="text-white font-bold text-xl">{exercise.name}</Text>
          <Text className="text-gray-400 text-sm font-semibold">
            Sets: {exercise.sets.length} | Reps: {exercise.sets[0]?.reps || 0}
          </Text>
          {exercise.targetMuscles?.length > 0 && (
            <Text className="text-sm text-gray-400">
              {exercise.targetMuscles.join(', ')}
            </Text>
          )}
        </View>
      </TouchableOpacity>

      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View className="flex-1 bg-black/90 p-4 justify-center rounded-3xl">
          <View className="bg-gray-90 rounded-3xl p-4">
            <View className="flex-row items-center space-x-4 mb-4 gap-4">
              <Image source={{ uri: exercise.img }} className="w-36 h-36 rounded-xl" />
              <View className="flex-1">
                  <Text className="text-white text-xl font-semibold mb-2">{exercise.name}</Text>


            {sets.map((set, index) => (
                <View key={index} className="flex-row mb-2 gap-2">
                <Text className="text-white mt-3">{index + 1}</Text>
                <TextInput
                  placeholder="0 Kg"
                  placeholderTextColor="#71717A"
                  value={set.weight}
                  onChangeText={(text) =>
                    setSets((prev) =>
                        prev.map((s, i) => (i === index ? { ...s, weight: text } : s))
                )
            }
                  className="flex-1 bg-black text-white text-center font-semibold py-3 rounded-lg"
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
                  className="flex-1 bg-black text-white text-center font-semibold py-3 rounded-lg"
                />
                    <TouchableOpacity 
                      className="rounded-2xl bg-black/40 p-2"
                      onPress={()=>removeSet(index)}>
                      <X color={'#ffffff'} size={20} />
                </TouchableOpacity>
              </View>
            ))}

            </View>
          </View>
            <TouchableOpacity onPress={handleAddSet}>
              <Text className="text-red-500 text-center mt-2 mb-4">ADD SET</Text>
            </TouchableOpacity>

            <Text className="text-white font-semibold mb-2">Choose Video</Text>
            <TouchableOpacity className="bg-black rounded-2xl px-4 py-4 mb-4 flex-row justify-between items-center">
              <Text className="text-gray-400">Select</Text>
              <ChevronRight color="#A1A1AA" />
            </TouchableOpacity>

            <Text className="text-white font-semibold mb-2">Upload Video</Text>
            <TouchableOpacity
              className="bg-black rounded-2xl px-4 py-4 mb-4 flex-row items-center space-x-2"
              onPress={handleVideoPick}
            >
              <UploadCloud size={20} color="#A1A1AA" />
              <Text className="text-gray-400">Browse Video</Text>
            </TouchableOpacity>

            {video && (
              <Text className="text-sm text-green-400 mt-1 text-center">Selected: {video}</Text>
            )}

            <TouchableOpacity
              className="mt-6 bg-red-500 py-3 rounded-xl"
              onPress={handleSave}
            >
              <Text className="text-white text-center font-semibold">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
