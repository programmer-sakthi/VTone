import { useState } from 'react';
import { Image, Text, TextInput, TouchableOpacity, View, Modal } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { ChevronRight, UploadCloud, X } from 'lucide-react-native';
import { Exercise, Set } from '~/types/Exercise';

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
        className="mt-4 flex-row items-center gap-4 space-x-4 rounded-2xl bg-gray-90 p-3"
        onPress={() => setModalVisible(true)}>
        <TouchableOpacity
          className={`h-5 w-5 items-center justify-center rounded-md border-2 ${
            selected ? 'border-red-500' : 'border-gray-600'
          }`}
          onPress={handleToggle}
          activeOpacity={0.7}>
          {selected && <View className="h-2.5 w-2.5 rounded-sm bg-red-500" />}
        </TouchableOpacity>
        <TouchableOpacity onPress={handleToggle}>
          <Image source={{ uri: exercise.img }} className="h-20 w-20 rounded-lg" />
        </TouchableOpacity>

        <View className="flex-1">
          <Text className="text-xl font-bold text-white">{exercise.name}</Text>
          <Text className="text-sm font-semibold text-gray-400">
            Sets: {exercise.sets.length} | Reps: {exercise.sets[0]?.reps || 0}
          </Text>
          {exercise.targetMuscles?.length > 0 && (
            <Text className="text-sm text-gray-400">{exercise.targetMuscles.join(', ')}</Text>
          )}
        </View>
      </TouchableOpacity>

      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View className="flex-1 justify-center rounded-3xl bg-black/90 p-4">
          <View className="rounded-3xl bg-gray-90 p-4">
            <View className="mb-4 flex-row items-center gap-4 space-x-4">
              <Image source={{ uri: exercise.img }} className="h-36 w-36 rounded-xl" />
              <View className="flex-1">
                <Text className="mb-2 text-xl font-semibold text-white">{exercise.name}</Text>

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

            <Text className="mb-2 font-semibold text-white">Choose Video</Text>
            <TouchableOpacity className="mb-4 flex-row items-center justify-between rounded-2xl bg-black px-4 py-4">
              <Text className="text-gray-400">Select</Text>
              <ChevronRight color="#A1A1AA" />
            </TouchableOpacity>

            <Text className="mb-2 font-semibold text-white">Upload Video</Text>
            <TouchableOpacity
              className="mb-4 flex-row items-center space-x-2 rounded-2xl bg-black px-4 py-4"
              onPress={handleVideoPick}>
              <UploadCloud size={20} color="#A1A1AA" />
              <Text className="text-gray-400">Browse Video</Text>
            </TouchableOpacity>

            {video && (
              <Text className="mt-1 text-center text-sm text-green-400">Selected: {video}</Text>
            )}

            <TouchableOpacity className="mt-6 rounded-xl bg-red-500 py-3" onPress={handleSave}>
              <Text className="text-center font-semibold text-white">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
