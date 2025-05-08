import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { updateClientGoals } from '~/api/client/updateClientGoals';

interface EditGoalsModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: () => void;
  clientId: string;
  initialData?: {
    targetWeight: number;
    dailyCalories: number;
    timeframe?: {
      weeks: number;
    };
    macros: {
      carbs: number;
      fat: number;
      protein: number;
    };
  };
  currentWeight?: number;
}

const EditGoalsModal = ({
  visible,
  onClose,
  onSubmit,
  clientId,
  initialData,
  currentWeight = 0,
}: EditGoalsModalProps) => {
  const [targetWeight, setTargetWeight] = useState(
    initialData?.targetWeight ? initialData.targetWeight.toString() : '0'
  );
  const [dailyCalories, setDailyCalories] = useState(
    initialData?.dailyCalories ? initialData.dailyCalories.toString() : '0'
  );
  const [weeks, setWeeks] = useState(
    initialData?.timeframe?.weeks ? initialData.timeframe.weeks.toString() : '12'
  );
  const [carbs, setCarbs] = useState(
    initialData?.macros?.carbs ? initialData.macros.carbs.toString() : '0'
  );
  const [fat, setFat] = useState(
    initialData?.macros?.fat ? initialData.macros.fat.toString() : '0'
  );
  const [protein, setProtein] = useState(
    initialData?.macros?.protein ? initialData.macros.protein.toString() : '0'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Calculate weekly weight change
  const calculateWeeklyChange = () => {
    const targetWeightNum = parseFloat(targetWeight) || 0;
    const weeksNum = parseInt(weeks) || 1;
    const weightDiff = targetWeightNum - currentWeight;
    
    if (weeksNum <= 0 || weightDiff === 0) return 0;
    
    return weightDiff / weeksNum;
  };
  
  const weeklyChange = calculateWeeklyChange();

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      await updateClientGoals(clientId, {
        targetWeight: parseFloat(targetWeight) || 0,
        dailyCalories: parseInt(dailyCalories) || 0,
        timeframe: {
          weeks: parseInt(weeks) || 12,
        },
        macros: {
          carbs: parseInt(carbs) || 0,
          fat: parseInt(fat) || 0,
          protein: parseInt(protein) || 0,
        },
      });
      onSubmit();
      onClose();
    } catch (error) {
      console.error('Error updating goals:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Goals</Text>
            <ScrollView style={styles.formContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Target Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={targetWeight}
                  onChangeText={setTargetWeight}
                  keyboardType="numeric"
                  placeholder="Enter target weight"
                  placeholderTextColor="#666"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Timeframe (weeks)</Text>
                <TextInput
                  style={styles.input}
                  value={weeks}
                  onChangeText={setWeeks}
                  keyboardType="numeric"
                  placeholder="Enter number of weeks"
                  placeholderTextColor="#666"
                />
                {weeklyChange !== 0 && (
                  <Text style={styles.weeklyChangeText}>
                    {weeklyChange > 0 
                      ? `Gain ${Math.abs(weeklyChange).toFixed(2)} kg per week` 
                      : `Lose ${Math.abs(weeklyChange).toFixed(2)} kg per week`}
                  </Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Daily Calories (kcal)</Text>
                <TextInput
                  style={styles.input}
                  value={dailyCalories}
                  onChangeText={setDailyCalories}
                  keyboardType="numeric"
                  placeholder="Enter daily calories"
                  placeholderTextColor="#666"
                />
              </View>

              <Text style={styles.sectionTitle}>Macros</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Carbs (g)</Text>
                <TextInput
                  style={styles.input}
                  value={carbs}
                  onChangeText={setCarbs}
                  keyboardType="numeric"
                  placeholder="Enter carbs"
                  placeholderTextColor="#666"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Fat (g)</Text>
                <TextInput
                  style={styles.input}
                  value={fat}
                  onChangeText={setFat}
                  keyboardType="numeric"
                  placeholder="Enter fat"
                  placeholderTextColor="#666"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Protein (g)</Text>
                <TextInput
                  style={styles.input}
                  value={protein}
                  onChangeText={setProtein}
                  keyboardType="numeric"
                  placeholder="Enter protein"
                  placeholderTextColor="#666"
                />
              </View>
            </ScrollView>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
                disabled={isSubmitting}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.submitButton]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                <Text style={styles.buttonText}>
                  {isSubmitting ? 'Saving...' : 'Save Goals'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#1E1E1E',
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
  },
  formContainer: {
    maxHeight: 400,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    color: 'white',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#333',
    borderRadius: 10,
    padding: 12,
    color: 'white',
    fontSize: 16,
  },
  weeklyChangeText: {
    fontSize: 14,
    color: '#71FD55',
    marginTop: 5,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#333',
    marginRight: 10,
  },
  submitButton: {
    backgroundColor: '#FD5555',
    marginLeft: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EditGoalsModal;
