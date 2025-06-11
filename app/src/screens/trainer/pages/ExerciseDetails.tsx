import * as ImagePicker from 'expo-image-picker';
import { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { handleDeleteExercise } from '~/api/trainer/DeleteExercise';
import { HandleUpdateExercise } from '~/api/trainer/EditExercise';
import Colors from '~/constants/colors';
import { TrainerContext } from '~/navigation/trainer/TrainerStack';

export default function ExerciseDetails({ route, navigation }: any) {
  const { exerciseData } = route.params;
  const { fetchData } = useContext(TrainerContext);

  const [description, setDescription] = useState(exerciseData.description);
  const [targetMuscles, setTargetMuscles] = useState(exerciseData.targetMuscles.join(', '));
  const [workoutPicture, setWorkoutPicture] = useState(exerciseData.workoutPicture);
  const [saving, setSaving] = useState(false);

  // Pick image from gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setWorkoutPicture(result.assets[0].uri);
    }
  };

  // Save changes handler
  const handleSave = async () => {
    setSaving(true);
    const updatedExercise = {
      ...exerciseData,
      description,
      targetMuscles: targetMuscles.split(',').map((m: string) => m.trim()),
      workoutPicture,
    };

    try {
      await HandleUpdateExercise(updatedExercise);
      await fetchData();
      Alert.alert('Success', 'Exercise updated!');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update exercise');
    } finally {
      setSaving(false);
    }
  };

  // Delete handler
  const handleDelete = async () => {
    Alert.alert('Delete Exercise', 'Are you sure you want to delete this exercise?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            await handleDeleteExercise(exerciseData.workoutName);
            await fetchData();
            Alert.alert('Deleted', 'Exercise deleted!');
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to delete exercise');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.black }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.label}>Exercise Image</Text>
        <TouchableOpacity onPress={pickImage} disabled={saving}>
          <Image source={{ uri: workoutPicture }} style={styles.image} />
          <Text style={styles.changeImg}>Change Image</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Exercise Name (Cannot be Edited)</Text>
        <TextInput
          style={styles.input}
          value={exerciseData.workoutName}
          editable={false}
          placeholder="Exercise Name"
          placeholderTextColor={Colors.gray}
        />

        <Text style={styles.label}>Exercise Type</Text>
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            {exerciseData.exerciseType === 'reps'
              ? 'Reps Only'
              : exerciseData.exerciseType === 'repsAndWeight'
                ? 'Reps and Weight'
                : exerciseData.exerciseType === 'time'
                  ? 'Time Based'
                  : 'Not specified'}
          </Text>
        </View>

        <Text style={styles.label}>Units</Text>
        <View style={styles.unitsContainer}>
          {exerciseData.units?.map((unit: string, index: number) => (
            <View key={index} style={styles.unitTag}>
              <Text style={styles.unitText}>{unit}</Text>
            </View>
          )) || <Text style={styles.infoText}>No units specified</Text>}
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, { height: 80 }]}
          value={description}
          onChangeText={setDescription}
          placeholder="Description"
          placeholderTextColor={Colors.gray}
          multiline
        />

        <Text style={styles.label}>Target Muscles (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={targetMuscles}
          onChangeText={setTargetMuscles}
          placeholder="e.g. Chest, Triceps"
          placeholderTextColor={Colors.gray}
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Save Changes</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.deleteBtn, saving && { opacity: 0.6 }]}
          onPress={handleDelete}
          disabled={saving}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Delete Exercise</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  label: {
    color: Colors.whiteShade,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 18,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#24262BB2',
    color: Colors.whiteShade,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    marginBottom: 4,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 18,
    alignSelf: 'center',
    marginBottom: 6,
    backgroundColor: '#333',
  },
  changeImg: {
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 10,
    textDecorationLine: 'underline',
  },
  saveBtn: {
    backgroundColor: Colors.primary || '#FD5555',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 30,
  },
  deleteBtn: {
    backgroundColor: '#d11a2a',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  infoContainer: {
    backgroundColor: '#24262BB2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 4,
  },
  infoText: {
    color: Colors.whiteShade,
    fontSize: 15,
  },
  unitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: '#24262BB2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 4,
  },
  unitTag: {
    backgroundColor: '#3688F7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  unitText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});
